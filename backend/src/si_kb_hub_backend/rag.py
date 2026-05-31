import hashlib
import os
import re
from collections.abc import Sequence
from typing import Any, Protocol

from langchain_core.documents import Document
from langchain_core.messages import HumanMessage, SystemMessage

from si_kb_hub_backend.schemas import AssistantReply, ChatRequest
from si_kb_hub_backend.settings import Settings, optional_secret, require_secret

FALLBACK_ANSWER = "不知道，请补充更多信息。"
SOURCE_ID_METADATA_KEYS = ("source", "reference", "uuid", "id", "url")
SOURCE_TITLE_METADATA_KEYS = ("title", "name", "source", "reference", "url")
DOCUMENT_BODY_MARKERS = ("【常见问法】", "【解答】")
MARKDOWN_MEDIA_PATTERN = re.compile(
    r"!\[[^\]]*\]\([^)\s]+(?:\s+[\"'][^\"']*[\"'])?\)",
    re.IGNORECASE,
)
HTML_MEDIA_SRC_PATTERN = re.compile(
    r"(<(?:img|video|source)\b[^>]*\bsrc\s*=\s*)([\"'])([^\"']+)(\2)",
    re.IGNORECASE,
)
BARE_MEDIA_URL_PATTERN = re.compile(
    r"https?://[^\s)\"']+\.(?:jpg|jpeg|png|gif|webp|bmp|svg|mp4|webm|ogg|ogv|mov|m4v)(?:[?#][^\s)\"']*)?",
    re.IGNORECASE,
)
WHITESPACE_PATTERN = re.compile(r"\s+")


class Retriever(Protocol):
    async def ainvoke(self, query: str) -> Sequence[Document]:
        """Return relevant documents for query."""


class ChatModel(Protocol):
    async def ainvoke(self, messages: Sequence[Any]) -> Any:
        """Return a model message."""


def _normalize_document_text(text: str) -> str:
    return text.replace("\r\n", "\n").replace("\r", "\n").strip()


def _strip_markdown_heading(line: str) -> str:
    stripped = line.strip()
    if stripped.startswith("#"):
        return stripped.lstrip("#").strip()
    return stripped


def _split_inline_markdown_heading(text: str) -> tuple[str, str] | None:
    stripped = text.strip()
    if not stripped.startswith("#"):
        return None

    without_heading_marker = stripped.lstrip("#").strip()
    marker_indexes = [
        without_heading_marker.find(marker)
        for marker in DOCUMENT_BODY_MARKERS
        if marker in without_heading_marker
    ]
    if not marker_indexes:
        return None

    body_start = min(marker_indexes)
    title = without_heading_marker[:body_start].strip()
    body = without_heading_marker[body_start:].strip()
    if not title or not body:
        return None
    return title, body


def _split_document_title_and_body(doc: Document) -> tuple[str | None, str]:
    text = _normalize_document_text(doc.page_content)
    inline_heading = _split_inline_markdown_heading(text)
    if inline_heading:
        return inline_heading

    lines = [line.strip() for line in text.split("\n")]
    non_empty_lines = [line for line in lines if line]
    if len(non_empty_lines) < 2:
        return None, text

    title = _strip_markdown_heading(non_empty_lines[0])
    body = "\n".join(non_empty_lines[1:]).strip()
    if not title or not body:
        return None, text
    return title, body


def _metadata_text(metadata: dict[str, Any], key: str) -> str | None:
    value = metadata.get(key)
    if value is None:
        return None
    text = str(value).strip()
    return text or None


def _source_id(doc: Document, index: int) -> str:
    metadata = doc.metadata or {}
    for key in SOURCE_ID_METADATA_KEYS:
        value = _metadata_text(metadata, key)
        if value:
            return f"source-{value}"
    digest = hashlib.sha1(doc.page_content.encode("utf-8")).hexdigest()[:12]
    return f"source-{digest or index + 1}"


def _source_title(doc: Document, index: int) -> str:
    document_title, _ = _split_document_title_and_body(doc)
    if document_title:
        return document_title

    metadata = doc.metadata or {}
    for key in SOURCE_TITLE_METADATA_KEYS:
        value = _metadata_text(metadata, key)
        if value:
            return value
    return f"Source {index + 1}"


def _source_id_collision_suffix(doc: Document, title: str) -> str:
    digest = hashlib.sha1(f"{title}\n{doc.page_content}".encode("utf-8")).hexdigest()[:8]
    return digest or "duplicate"


def _canonical_document_text(doc: Document) -> str:
    text = _normalize_document_text(doc.page_content)
    text = MARKDOWN_MEDIA_PATTERN.sub("![media]", text)
    text = HTML_MEDIA_SRC_PATTERN.sub(r"\1\2__MEDIA_URL__\2", text)
    text = BARE_MEDIA_URL_PATTERN.sub("__MEDIA_URL__", text)
    return WHITESPACE_PATTERN.sub(" ", text).strip().casefold()


def deduplicate_documents(docs: Sequence[Document]) -> list[Document]:
    deduped: list[Document] = []
    seen_texts: set[str] = set()
    for doc in docs:
        key = _canonical_document_text(doc)
        if not key:
            key = _source_id(doc, len(deduped))
        if key in seen_texts:
            continue
        seen_texts.add(key)
        deduped.append(doc)
    return deduped


def build_sources(docs: Sequence[Document]) -> list[dict[str, str]]:
    sources: list[dict[str, str]] = []
    seen_source_documents: set[tuple[str, str]] = set()
    emitted_ids: set[str] = set()
    for doc in deduplicate_documents(docs):
        source_index = len(sources)
        source_id = _source_id(doc, source_index)
        title = _source_title(doc, source_index)
        source_key = (source_id, title)
        if source_key in seen_source_documents:
            continue
        seen_source_documents.add(source_key)

        emitted_id = source_id
        if emitted_id in emitted_ids:
            emitted_id = f"{source_id}-{_source_id_collision_suffix(doc, title)}"
        _, source_body = _split_document_title_and_body(doc)
        emitted_ids.add(emitted_id)
        sources.append(
            {
                "id": emitted_id,
                "title": title,
                "content": source_body,
                "snippet": source_body,
            }
        )
    return sources


def format_documents(docs: Sequence[Document]) -> str:
    return "\n".join(f"<document>\n{doc.page_content}\n</document>" for doc in docs)


def build_system_prompt(context: str, request: ChatRequest) -> str:
    role_hint = {
        "distributor": "经销商",
        "end_user": "终端用户",
        "customer_service": "客服坐席",
    }[request.role]
    language_hint = {
        "zh": "中文",
        "en": "English",
        "es": "Español",
    }[request.language]
    return f"""您是一位 SI 客服知识库助手，回答对象是{role_hint}。请使用{language_hint}回答。

请只依据<context>中的知识库内容回答，禁止编造。
如果知识库中没有答案，请直接回答“不知道，请补充更多信息。”。
回答要简明，优先给出可执行步骤；可以使用 Markdown 项目符号。
如果知识库文档中包含图片、视频或其他媒体链接，必须在答案中原样输出对应链接；保留原始 Markdown/HTML 媒体格式，不要改写或省略 URL。

<context>
{context}
</context>"""


def _message_content(message: Any) -> str:
    content = getattr(message, "content", message)
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        return "".join(
            item if isinstance(item, str) else str(item.get("text", ""))
            for item in content
        ).strip()
    return str(content).strip()


class SimpleRagService:
    def __init__(self, retriever: Retriever, llm: ChatModel):
        self._retriever = retriever
        self._llm = llm

    async def answer(self, request: ChatRequest) -> AssistantReply:
        docs = list(await self._retriever.ainvoke(request.message))
        if not docs:
            return AssistantReply(text=FALLBACK_ANSWER, sources=[])

        deduped_docs = deduplicate_documents(docs)
        context = format_documents(deduped_docs)
        messages = [
            SystemMessage(content=build_system_prompt(context, request)),
            HumanMessage(content=request.message),
        ]
        generation = await self._llm.ainvoke(messages)
        text = _message_content(generation) or FALLBACK_ANSWER
        return AssistantReply(text=text, sources=build_sources(deduped_docs))


def _dashscope_embedding_model_name(configured_model: str) -> str:
    provider, _, model = configured_model.partition("/")
    if provider == "dashscope" and model:
        return model
    return configured_model


def _clean_optional_string(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


def build_qdrant_connection_kwargs(settings: Settings) -> dict[str, Any]:
    url = _clean_optional_string(settings.qdrant.url)
    api_key = optional_secret(settings.qdrant.api_key)
    common: dict[str, Any] = {
        "prefer_grpc": settings.qdrant.prefer_grpc,
    }
    if api_key:
        common["api_key"] = api_key

    if url:
        return {
            **common,
            "url": url,
            "grpc_port": settings.qdrant.grpc_port,
        }

    return {
        **common,
        "host": _clean_optional_string(settings.qdrant.host) or "localhost",
        "port": settings.qdrant.port,
        "grpc_port": settings.qdrant.grpc_port,
    }


def build_rag_service(settings: Settings) -> SimpleRagService:
    from langchain_community.chat_models import ChatTongyi
    from langchain_community.embeddings import DashScopeEmbeddings
    from langchain_qdrant import FastEmbedSparse, QdrantVectorStore, RetrievalMode

    dashscope_api_key = require_secret(settings.dashscope.api_key, "DASHSCOPE_API_KEY")
    os.environ["DASHSCOPE_API_KEY"] = dashscope_api_key

    embedding = DashScopeEmbeddings(
        model=_dashscope_embedding_model_name(settings.retrieval.embedding_model),
        dashscope_api_key=dashscope_api_key,
    )
    vectorstore = QdrantVectorStore.from_existing_collection(
        collection_name=settings.retrieval.collection_name,
        embedding=embedding,
        retrieval_mode=RetrievalMode.HYBRID,
        vector_name="dense",
        sparse_embedding=FastEmbedSparse(
            model_name="Qdrant/bm25",
            local_files_only=os.getenv("FASTEMBED_LOCAL_FILE_ONLY", "false").lower() == "true",
        ),
        sparse_vector_name="sparse",
        **build_qdrant_connection_kwargs(settings),
    )
    retriever = vectorstore.as_retriever(
        search_type=settings.retrieval.search_type,
        search_kwargs={
            "k": settings.retrieval.top_k,
            "fetch_k": settings.retrieval.fetch_k,
            "score_threshold": settings.retrieval.score_threshold,
        },
    )
    llm = ChatTongyi(
        model=settings.llm.model,
        dashscope_api_key=dashscope_api_key,
        temperature=settings.llm.temperature,
        streaming=False,
        incremental_output=False,
        model_kwargs={"incremental_output": False},
    )
    return SimpleRagService(retriever=retriever, llm=llm)
