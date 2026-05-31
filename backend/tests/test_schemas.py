import pytest
from pydantic import ValidationError

from si_kb_hub_backend.schemas import ChatRequest


def test_chat_request_rejects_blank_message():
    with pytest.raises(ValidationError):
        ChatRequest(language="zh", role="end_user", message="   ")


def test_chat_request_strips_message():
    request = ChatRequest(language="zh", role="end_user", message="  怎么校准？  ")

    assert request.message == "怎么校准？"
