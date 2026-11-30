from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import Status
from app.schemas.compliments import MAX_COMPLIMENT

Kind = Literal["compliment", "meme"]
AiDecision = Literal["approve", "reject", "unsure"]
Category = Literal[
    "none",
    "insult",
    "hate",
    "harassment",
    "threat",
    "sexual",
    "violence",
    "personal_data",
    "negative",
    "spam",
    "manipulation",
    "other",
    "unavailable",
]
# "auto": clear cases are decided by the AI. "suggest": the AI only advises, people decide.
Mode = Literal["auto", "suggest"]
Actor = Literal["ai", "team", "visitor"]


class AiCheck(BaseModel):
    decision: AiDecision
    category: Category
    reason: str
    model: str
    checked_at: int


class LogEntry(BaseModel):
    at: int
    by: Actor
    action: str
    note: str = ""


class ModerationItem(BaseModel):
    kind: Kind
    id: str
    text: str
    image: str | None
    status: Status
    created_at: int
    checking: bool  # the AI check is still running
    ai: AiCheck | None
    decided_by: Actor | None
    decided_at: int | None
    history: list[LogEntry]


class AiStatus(BaseModel):
    enabled: bool  # false: no API key, everything is reviewed by people
    mode: Mode
    model: str


class ModerationOverview(BaseModel):
    ai: AiStatus
    items: list[ModerationItem]


class ModerationSettings(BaseModel):
    mode: Mode


class Decision(BaseModel):
    status: Literal["approved", "rejected"]
    # optional corrected text for a compliment
    text: str | None = Field(default=None, min_length=3, max_length=MAX_COMPLIMENT)
