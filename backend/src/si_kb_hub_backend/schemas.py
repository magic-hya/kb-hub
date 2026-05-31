from typing import Literal

from pydantic import BaseModel, Field, field_validator

LanguageId = Literal["zh", "en", "es"]
RoleId = Literal["distributor", "end_user", "customer_service"]


class SourceCitation(BaseModel):
    id: str
    title: str
    content: str = ""
    snippet: str


class AssistantReply(BaseModel):
    text: str
    sources: list[SourceCitation]


class ChatRequest(BaseModel):
    language: LanguageId
    role: RoleId
    message: str = Field(min_length=1)

    @field_validator("message")
    @classmethod
    def strip_and_require_message(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("message must not be blank")
        return stripped
