from si_kb_hub_backend.main import create_app
from si_kb_hub_backend.schemas import AssistantReply, ChatRequest


class FakeRagService:
    def __init__(self):
        self.requests: list[ChatRequest] = []

    async def answer(self, request: ChatRequest) -> AssistantReply:
        self.requests.append(request)
        return AssistantReply(
            text="真实 RAG 答案",
            sources=[{"id": "source-1", "title": "FAQ", "content": "完整内容", "snippet": "片段"}],
        )


async def test_health_endpoint():
    app = create_app(rag_service=FakeRagService())
    import httpx

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_chat_endpoint_returns_frontend_shape():
    service = FakeRagService()
    app = create_app(rag_service=service)
    import httpx

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post(
            "/api/chat",
            json={"language": "zh", "role": "end_user", "message": "怎么安装？"},
        )

    assert response.status_code == 200
    assert response.json() == {
        "text": "真实 RAG 答案",
        "sources": [{"id": "source-1", "title": "FAQ", "content": "完整内容", "snippet": "片段"}],
    }
    assert service.requests[0].message == "怎么安装？"


async def test_chat_endpoint_rejects_blank_message():
    app = create_app(rag_service=FakeRagService())
    import httpx

    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post(
            "/api/chat",
            json={"language": "zh", "role": "end_user", "message": "   "},
        )

    assert response.status_code == 422
