from pathlib import Path

import pytest

from si_kb_hub_backend.settings import (
    RuntimeSettingsError,
    Settings,
    require_secret,
    validate_runtime_settings,
)


def test_settings_load_public_yaml_and_runtime_env(monkeypatch: pytest.MonkeyPatch, tmp_path: Path):
    monkeypatch.chdir(tmp_path)
    config_file = tmp_path / "config.yaml"
    config_file.write_text(
        """
app:
  title: Custom KB Hub
retrieval:
  collection_name: custom-docs
qdrant:
  port: 7000
""",
        encoding="utf-8",
    )

    monkeypatch.setenv("CONFIG_FILE", str(config_file))
    monkeypatch.setenv("DASHSCOPE_API_KEY", "dashscope-secret")
    monkeypatch.setenv("QDRANT_HOST", "qdrant.local")

    settings = Settings()

    assert settings.app.title == "Custom KB Hub"
    assert settings.retrieval.collection_name == "custom-docs"
    assert settings.qdrant.port == 7000
    assert settings.qdrant.host == "qdrant.local"
    assert require_secret(settings.dashscope.api_key, "DASHSCOPE_API_KEY") == "dashscope-secret"


def test_validate_runtime_settings_reports_missing_dashscope_key(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
):
    monkeypatch.chdir(tmp_path)
    config_file = tmp_path / "config.yaml"
    config_file.write_text("app:\n  title: Missing Secret\n", encoding="utf-8")

    monkeypatch.setenv("CONFIG_FILE", str(config_file))
    monkeypatch.delenv("DASHSCOPE_API_KEY", raising=False)

    with pytest.raises(RuntimeSettingsError, match="DASHSCOPE_API_KEY"):
        validate_runtime_settings(Settings())
