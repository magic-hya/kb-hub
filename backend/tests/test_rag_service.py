from langchain_core.documents import Document

from si_kb_hub_backend.rag import SimpleRagService, build_qdrant_connection_kwargs, build_sources
from si_kb_hub_backend.schemas import ChatRequest
from si_kb_hub_backend.settings import Settings


class FakeRetriever:
    def __init__(self, docs: list[Document]):
        self.docs = docs
        self.queries: list[str] = []

    async def ainvoke(self, query: str):
        self.queries.append(query)
        return self.docs


class FakeMessage:
    def __init__(self, content: str):
        self.content = content


class FakeLlm:
    def __init__(self, content: str):
        self.content = content
        self.messages = None

    async def ainvoke(self, messages):
        self.messages = messages
        return FakeMessage(self.content)


async def test_simple_rag_service_returns_frontend_reply_shape():
    docs = [
        Document(
            page_content="安装前需要清洁皮肤并保持干燥。",
            metadata={"title": "安装传感器", "source": "faq"},
        )
    ]
    retriever = FakeRetriever(docs)
    llm = FakeLlm("请先清洁皮肤并保持干燥。")
    service = SimpleRagService(retriever=retriever, llm=llm)

    reply = await service.answer(ChatRequest(language="zh", role="end_user", message="安装前要做什么？"))

    assert reply.text == "请先清洁皮肤并保持干燥。"
    assert [source.model_dump() for source in reply.sources] == [
        {
            "id": "source-faq",
            "title": "安装传感器",
            "content": "安装前需要清洁皮肤并保持干燥。",
            "snippet": "安装前需要清洁皮肤并保持干燥。",
        }
    ]
    assert retriever.queries == ["安装前要做什么？"]
    assert "安装前需要清洁皮肤并保持干燥。" in llm.messages[0].content


async def test_simple_rag_service_deduplicates_logical_documents_before_prompting():
    docs = [
        Document(
            page_content=(
                "# GS3区别\n"
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s1/i/484989_16.jpg)"
            ),
            metadata={"reference": "https://kb.example/gs3-old", "title": "GS3区别"},
        ),
        Document(
            page_content=(
                "# GS3区别\n"
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s4/i/484989_16.jpg)"
            ),
            metadata={"reference": "https://kb.example/gs3-new", "title": "GS3区别"},
        ),
    ]
    llm = FakeLlm("GS3 是一款新品。")
    service = SimpleRagService(retriever=FakeRetriever(docs), llm=llm)

    reply = await service.answer(ChatRequest(language="zh", role="end_user", message="GS3和GS1有什么区别？"))

    assert llm.messages[0].content.count("<document>") == 1
    assert llm.messages[0].content.count("484989_16.jpg") == 1
    assert len(reply.sources) == 1


async def test_simple_rag_service_keeps_distinct_documents_after_media_deduplication():
    docs = [
        Document(
            page_content=(
                "# GS3区别\n"
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s4/i/484989_16.jpg)"
            ),
            metadata={"source": "baklib-article", "title": "GS3区别"},
        ),
        Document(
            page_content=(
                "# GS3区别\n"
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s1/i/484989_16.jpg)"
            ),
            metadata={"source": "baklib-article", "title": "GS3区别"},
        ),
        Document(
            page_content=(
                "# ICGM标准\n"
                "【常见问法】GS3是否达到了ICGM的标准呢？\n"
                "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，"
                "GS3的核心指标全面达到 iCGM国际标准哦~"
            ),
            metadata={"source": "baklib-article", "title": "ICGM标准"},
        ),
    ]
    llm = FakeLlm("GS3 是一款新品。")
    service = SimpleRagService(retriever=FakeRetriever(docs), llm=llm)

    reply = await service.answer(ChatRequest(language="zh", role="end_user", message="GS3和GS1有什么区别？"))

    assert llm.messages[0].content.count("<document>") == 2
    assert len(reply.sources) == 2
    assert [source.title for source in reply.sources] == ["GS3区别", "ICGM标准"]
    assert "如果知识库文档中包含图片、视频或其他媒体链接" in llm.messages[0].content
    assert "![](http://localhost:8080/assets/s4/i/484989_16.jpg)" in llm.messages[0].content


async def test_simple_rag_service_returns_fallback_without_documents():
    service = SimpleRagService(retriever=FakeRetriever([]), llm=FakeLlm("不应调用"))

    reply = await service.answer(ChatRequest(language="zh", role="end_user", message="未知问题"))

    assert reply.text == "不知道，请补充更多信息。"
    assert reply.sources == []


def test_build_sources_uses_stable_fallback_id_when_metadata_missing():
    docs = [Document(page_content="第一段内容用于生成来源片段。")]

    first = build_sources(docs)
    second = build_sources(docs)

    assert first == second
    assert first[0]["id"].startswith("source-")
    assert first[0]["title"] == "Source 1"
    assert first[0]["content"] == "第一段内容用于生成来源片段。"
    assert first[0]["snippet"] == "第一段内容用于生成来源片段。"


def test_build_sources_uses_document_heading_as_title_and_remaining_body_as_snippet():
    docs = [
        Document(
            page_content=(
                "# GS3区别\n"
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s4/i/484989_16.jpg)"
            ),
            metadata={"reference": "https://kb.example/gs3", "title": "Baklib chunk title"},
        )
    ]

    assert build_sources(docs) == [
        {
            "id": "source-https://kb.example/gs3",
            "title": "GS3区别",
            "content": (
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s4/i/484989_16.jpg)"
            ),
            "snippet": (
                "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n"
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n"
                "![](http://localhost:8080/assets/s4/i/484989_16.jpg)"
            ),
        }
    ]


def test_build_sources_splits_single_line_markdown_heading_documents():
    docs = [
        Document(
            page_content=(
                "# GS3区别 【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗 "
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~ "
                "![](http://localhost:8080/assets/s4/i/484989_16.jpg)"
            ),
            metadata={"source": "baklib-article", "title": "Baklib chunk title"},
        ),
        Document(
            page_content=(
                "# GS3区别 【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗 "
                "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~ "
                "![](http://localhost:8080/assets/s1/i/484989_16.jpg)"
            ),
            metadata={"source": "baklib-article", "title": "Baklib chunk title"},
        ),
        Document(
            page_content=(
                "# ICGM标准 【常见问法】GS3是否达到了ICGM的标准呢？ "
                "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，"
                "GS3的核心指标全面达到 iCGM国际标准哦~"
            ),
            metadata={"source": "baklib-article", "title": "Baklib chunk title"},
        ),
    ]

    sources = build_sources(docs)

    assert len(sources) == 2
    assert sources[0]["title"] == "GS3区别"
    assert sources[0]["content"].startswith("【常见问法】GS3和GS1有什么区别？")
    assert sources[1]["title"] == "ICGM标准"
    assert sources[1]["content"].startswith("【常见问法】GS3是否达到了ICGM的标准呢？")


def test_build_sources_deduplicates_chunks_from_same_reference():
    docs = [
        Document(
            page_content="第一段命中内容。",
            metadata={"reference": "https://kb.example/install", "title": "安装传感器"},
        ),
        Document(
            page_content="第二段命中内容。",
            metadata={"reference": "https://kb.example/install", "title": "安装传感器"},
        ),
        Document(
            page_content="另一篇文档内容。",
            metadata={"reference": "https://kb.example/troubleshooting", "title": "故障排查"},
        ),
    ]

    assert build_sources(docs) == [
        {
            "id": "source-https://kb.example/install",
            "title": "安装传感器",
            "content": "第一段命中内容。",
            "snippet": "第一段命中内容。",
        },
        {
            "id": "source-https://kb.example/troubleshooting",
            "title": "故障排查",
            "content": "另一篇文档内容。",
            "snippet": "另一篇文档内容。",
        },
    ]


def test_build_sources_deduplicates_documents_by_generated_content_id():
    docs = [
        Document(page_content="重复内容用于生成稳定 ID。"),
        Document(page_content="重复内容用于生成稳定 ID。"),
    ]

    sources = build_sources(docs)

    assert len(sources) == 1
    assert sources[0]["title"] == "Source 1"


def test_qdrant_connection_omits_blank_url_when_host_is_configured():
    settings = Settings(qdrant={"url": "", "host": "localhost", "port": 6333})

    kwargs = build_qdrant_connection_kwargs(settings)

    assert "url" not in kwargs
    assert kwargs["host"] == "localhost"
    assert kwargs["port"] == 6333


def test_qdrant_connection_prefers_url_over_host():
    settings = Settings(
        qdrant={
            "url": "http://qdrant.example:6333",
            "host": "localhost",
            "port": 6333,
        }
    )

    kwargs = build_qdrant_connection_kwargs(settings)

    assert kwargs["url"] == "http://qdrant.example:6333"
    assert "host" not in kwargs
    assert "port" not in kwargs
