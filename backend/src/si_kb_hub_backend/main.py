import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from si_kb_hub_backend.rag import build_rag_service
from si_kb_hub_backend.schemas import AssistantReply, ChatRequest
from si_kb_hub_backend.settings import Settings, get_settings, validate_runtime_settings

logger = logging.getLogger(__name__)


def _langsmith_tracing_enabled() -> bool:
    from langsmith.utils import tracing_is_enabled

    return tracing_is_enabled() is True


async def _get_rag_service(request: Request) -> Any:
    return request.app.state.rag_service


def create_app(
    *,
    settings: Settings | None = None,
    rag_service: Any | None = None,
) -> FastAPI:
    app_settings = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        if rag_service is None:
            validate_runtime_settings(app_settings)
            app.state.rag_service = build_rag_service(app_settings)
        else:
            app.state.rag_service = rag_service
        logger.info("starting SI KB Hub backend")
        if _langsmith_tracing_enabled():
            from langsmith.utils import get_tracer_project

            logger.info("LangSmith tracing enabled for project=%s", get_tracer_project())
        try:
            yield
        finally:
            logger.info("stopped SI KB Hub backend")

    app = FastAPI(
        lifespan=lifespan,
        title=app_settings.app.title,
        version=app_settings.app.version,
        root_path=app_settings.app.root,
        root_path_in_servers=True,
        debug=app_settings.app.debug,
    )
    if rag_service is not None:
        app.state.rag_service = rag_service

    if app_settings.app.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=app_settings.app.cors_origins,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    @app.get("/health")
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/api/chat", response_model=AssistantReply)
    async def chat(
        request: ChatRequest,
        service: Any = Depends(_get_rag_service),
    ) -> AssistantReply:
        return await service.answer(request)

    return app


app = create_app()
