import os
from copy import deepcopy
from functools import lru_cache
from pathlib import Path
from typing import Any, get_args

from dotenv import dotenv_values
from pydantic import BaseModel, Field, SecretStr
from pydantic_settings import (
    BaseSettings,
    PydanticBaseSettingsSource,
    SettingsConfigDict,
    YamlConfigSettingsSource,
)

PROJECT_ROOT = Path(__file__).resolve().parents[2]

# LangSmith/LangChain read os.environ directly; pydantic-settings alone does not
# export every .env entry into the process environment.
def _load_observability_env() -> None:
    env_file = PROJECT_ROOT / ".env"
    if not env_file.is_file():
        return
    for key, value in dotenv_values(env_file).items():
        if key.startswith(("LANGSMITH_", "LANGCHAIN_")) and value is not None:
            os.environ.setdefault(key, value)


_load_observability_env()

CONFIG_FILE_ENV_VARS = ("APP_CONFIG_FILE", "CONFIG_FILE")
RUNTIME_ENV_NAME_SCHEMA_EXTRA_KEY = "runtime_env_name"


class RuntimeSettingsError(RuntimeError):
    """Raised when runtime configuration is incomplete."""


def get_config_file_path() -> Path:
    configured_path = next(
        (os.getenv(env_var) for env_var in CONFIG_FILE_ENV_VARS if os.getenv(env_var)),
        None,
    )
    if configured_path:
        path = Path(configured_path).expanduser()
        return path if path.is_absolute() else PROJECT_ROOT / path

    profile = os.getenv("PROFILE")
    config_name = f"config.{profile}.yaml" if profile else "config.yaml"
    return PROJECT_ROOT / config_name


def _drop_nested_key(data: dict[str, Any], path: tuple[str, ...]) -> None:
    cursor: Any = data
    for key in path[:-1]:
        if not isinstance(cursor, dict):
            return
        cursor = cursor.get(key)
    if isinstance(cursor, dict):
        cursor.pop(path[-1], None)


def _set_nested_key(data: dict[str, Any], path: tuple[str, ...], value: str | None) -> None:
    cursor = data
    for key in path[:-1]:
        next_cursor = cursor.setdefault(key, {})
        if not isinstance(next_cursor, dict):
            return
        cursor = next_cursor
    cursor[path[-1]] = value


def _annotation_contains_secret_str(annotation: Any) -> bool:
    if annotation is SecretStr:
        return True
    return any(_annotation_contains_secret_str(arg) for arg in get_args(annotation))


def _base_model_type(annotation: Any) -> type[BaseModel] | None:
    if isinstance(annotation, type) and issubclass(annotation, BaseModel):
        return annotation
    return None


def _field_config_key(field_name: str, alias: str | None) -> str:
    return alias if alias else field_name


def _iter_secret_field_paths(
    model_type: type[BaseModel],
    prefix: tuple[str, ...] = (),
) -> tuple[tuple[str, ...], ...]:
    paths: list[tuple[str, ...]] = []
    for field_name, field in model_type.model_fields.items():
        path = (*prefix, _field_config_key(field_name, field.alias))
        if _annotation_contains_secret_str(field.annotation):
            paths.append(path)
            continue

        nested_model_type = _base_model_type(field.annotation)
        if nested_model_type is not None:
            paths.extend(_iter_secret_field_paths(nested_model_type, path))
    return tuple(paths)


@lru_cache
def _secret_config_paths(settings_cls: type[BaseModel]) -> tuple[tuple[str, ...], ...]:
    return _iter_secret_field_paths(settings_cls)


def _field_runtime_env_name(field: Any) -> str | None:
    schema_extra = field.json_schema_extra
    if not isinstance(schema_extra, dict):
        return None
    runtime_env_name = schema_extra.get(RUNTIME_ENV_NAME_SCHEMA_EXTRA_KEY)
    if isinstance(runtime_env_name, str) and runtime_env_name.strip():
        return runtime_env_name
    return None


def _iter_runtime_env_field_paths(
    model_type: type[BaseModel],
    prefix: tuple[str, ...] = (),
) -> tuple[tuple[tuple[str, ...], str], ...]:
    paths: list[tuple[tuple[str, ...], str]] = []
    for field_name, field in model_type.model_fields.items():
        path = (*prefix, _field_config_key(field_name, field.alias))
        runtime_env_name = _field_runtime_env_name(field)
        if runtime_env_name:
            paths.append((path, runtime_env_name))
            continue

        nested_model_type = _base_model_type(field.annotation)
        if nested_model_type is not None:
            paths.extend(_iter_runtime_env_field_paths(nested_model_type, path))
    return tuple(paths)


@lru_cache
def _runtime_env_config_paths(
    settings_cls: type[BaseModel],
) -> tuple[tuple[tuple[str, ...], str], ...]:
    return _iter_runtime_env_field_paths(settings_cls)


def _runtime_secret_env_name(path: tuple[str, ...]) -> str:
    return "_".join(path).upper()


@lru_cache
def _runtime_only_config_paths(settings_cls: type[BaseModel]) -> tuple[tuple[str, ...], ...]:
    return tuple(path for path, _env_name in _runtime_env_config_paths(settings_cls))


def _ignored_public_config_paths(settings_cls: type[BaseModel]) -> tuple[tuple[str, ...], ...]:
    return _secret_config_paths(settings_cls)


class PublicNestedConfigSettingsSource(PydanticBaseSettingsSource):
    def __init__(
        self,
        settings_cls: type[BaseSettings],
        source: PydanticBaseSettingsSource,
    ) -> None:
        super().__init__(settings_cls)
        self._settings_cls = settings_cls
        self._source = source

    def get_field_value(self, field: Any, field_name: str) -> tuple[Any, str, bool]:
        return self._source.get_field_value(field, field_name)

    def __call__(self) -> dict[str, Any]:
        data = deepcopy(self._source())
        if not isinstance(data, dict):
            return {}
        for path in _ignored_public_config_paths(self._settings_cls):
            _drop_nested_key(data, path)
        return data


class RuntimeEnvSettingsSource(PydanticBaseSettingsSource):
    def __init__(
        self,
        settings_cls: type[BaseSettings],
        dotenv_settings: PydanticBaseSettingsSource,
    ) -> None:
        super().__init__(settings_cls)
        self._settings_cls = settings_cls
        self._dotenv_settings = dotenv_settings

    def get_field_value(self, field: Any, field_name: str) -> tuple[Any, str, bool]:
        return None, field_name, False

    def _env_value(self, env_var: str) -> str | None:
        value = os.getenv(env_var)
        if value is not None:
            return value
        dotenv_vars = getattr(self._dotenv_settings, "env_vars", {})
        return dotenv_vars.get(env_var) or dotenv_vars.get(env_var.lower())

    def __call__(self) -> dict[str, Any]:
        data: dict[str, Any] = {}
        for path in _secret_config_paths(self._settings_cls):
            value = self._env_value(_runtime_secret_env_name(path))
            if value is not None:
                _set_nested_key(data, path, value)
        for path, env_var in _runtime_env_config_paths(self._settings_cls):
            value = self._env_value(env_var)
            if value is not None:
                _set_nested_key(data, path, value)
        return data


class PublicYamlConfigSettingsSource(YamlConfigSettingsSource):
    def __init__(self, settings_cls: type[BaseSettings], **kwargs: Any) -> None:
        super().__init__(settings_cls, **kwargs)
        self._settings_cls = settings_cls

    def __call__(self) -> dict[str, Any]:
        data = deepcopy(super().__call__())
        if not isinstance(data, dict):
            return {}
        for path in _ignored_public_config_paths(self._settings_cls):
            _drop_nested_key(data, path)
        return data


class AppConfig(BaseModel):
    title: str = "SI KB Hub Backend"
    version: str = "0.1.0"
    debug: bool = False
    root: str = ""
    cors: str = ""

    @property
    def cors_origins(self) -> list[str]:
        if not self.cors:
            return []
        return [origin.strip() for origin in self.cors.split(",") if origin.strip()]


class DashScopeConfig(BaseModel):
    api_key: SecretStr | None = None


class LlmConfig(BaseModel):
    provider: str = "tongyi"
    model: str = "qwen-plus"
    temperature: float = 0.0


class RetrievalConfig(BaseModel):
    collection_name: str = "si-docs"
    embedding_model: str = "dashscope/text-embedding-v3"
    search_type: str = "mmr"
    top_k: int = 3
    fetch_k: int = 20
    score_threshold: float = 0.6


class QdrantConfig(BaseModel):
    url: str | None = Field(
        default=None,
        json_schema_extra={RUNTIME_ENV_NAME_SCHEMA_EXTRA_KEY: "QDRANT_URL"},
    )
    host: str | None = Field(
        default="localhost",
        json_schema_extra={RUNTIME_ENV_NAME_SCHEMA_EXTRA_KEY: "QDRANT_HOST"},
    )
    port: int = Field(
        default=6333,
        json_schema_extra={RUNTIME_ENV_NAME_SCHEMA_EXTRA_KEY: "QDRANT_PORT"},
    )
    grpc_port: int = Field(
        default=6334,
        json_schema_extra={RUNTIME_ENV_NAME_SCHEMA_EXTRA_KEY: "QDRANT_GRPC_PORT"},
    )
    prefer_grpc: bool = True
    api_key: SecretStr | None = None


class LoggingConfig(BaseModel):
    level: str = "INFO"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        env_nested_delimiter="__",
        extra="ignore",
    )

    app: AppConfig = Field(default_factory=AppConfig)
    dashscope: DashScopeConfig = Field(default_factory=DashScopeConfig)
    llm: LlmConfig = Field(default_factory=LlmConfig)
    retrieval: RetrievalConfig = Field(default_factory=RetrievalConfig)
    qdrant: QdrantConfig = Field(default_factory=QdrantConfig)
    logging: LoggingConfig = Field(default_factory=LoggingConfig)

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: PydanticBaseSettingsSource,
        env_settings: PydanticBaseSettingsSource,
        dotenv_settings: PydanticBaseSettingsSource,
        file_secret_settings: PydanticBaseSettingsSource,
    ) -> tuple[PydanticBaseSettingsSource, ...]:
        del file_secret_settings
        yaml_settings = PublicYamlConfigSettingsSource(
            settings_cls,
            yaml_file=get_config_file_path(),
            yaml_file_encoding="utf-8",
        )
        runtime_env_settings = RuntimeEnvSettingsSource(settings_cls, dotenv_settings)
        public_env_settings = PublicNestedConfigSettingsSource(settings_cls, env_settings)
        public_dotenv_settings = PublicNestedConfigSettingsSource(settings_cls, dotenv_settings)
        return (
            init_settings,
            runtime_env_settings,
            public_env_settings,
            public_dotenv_settings,
            yaml_settings,
        )


def _secret_value_is_missing(value: SecretStr | None) -> bool:
    return value is None or not value.get_secret_value().strip()


def require_secret(value: SecretStr | None, env_var: str) -> str:
    if _secret_value_is_missing(value):
        raise RuntimeSettingsError(f"missing required runtime config: {env_var}")
    return value.get_secret_value()


def optional_secret(value: SecretStr | None) -> str | None:
    if _secret_value_is_missing(value):
        return None
    return value.get_secret_value()


def validate_runtime_settings(settings: Settings) -> None:
    missing: list[str] = []
    if _secret_value_is_missing(settings.dashscope.api_key):
        missing.append("DASHSCOPE_API_KEY")

    if missing:
        raise RuntimeSettingsError(f"missing required runtime config: {', '.join(missing)}")


@lru_cache
def get_settings() -> Settings:
    return Settings()
