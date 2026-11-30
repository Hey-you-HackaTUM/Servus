from typing import Literal, Self

from pydantic import BaseModel, Field

from app.features.compliments.schemas import MAX_COMPLIMENT
from app.features.memes.schemas import ADMIN_MEDIA, picture_url
from app.features.moderation.models import Actor, AiDecision, Category, Kind, Mode, ReviewedItem, ReviewOverview
from app.shared.models import Status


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

    @classmethod
    def of(cls, item: ReviewedItem) -> Self:
        return cls.model_validate(
            {
                "kind": item.kind,
                "id": item.id,
                "text": item.text,
                "image": picture_url(item.image, ADMIN_MEDIA) if item.image else None,
                "status": item.status,
                "created_at": item.created_at,
                "checking": item.review.checking,
                "ai": item.review.ai,
                "decided_by": item.review.decided_by,
                "decided_at": item.review.decided_at,
                "history": item.history,
            },
            from_attributes=True,
        )


class AiStatus(BaseModel):
    enabled: bool  # false: no API key, everything is reviewed by people
    mode: Mode
    model: str


class ModerationOverview(BaseModel):
    ai: AiStatus
    items: list[ModerationItem]

    @classmethod
    def of(cls, overview: ReviewOverview) -> Self:
        return cls(
            ai=AiStatus.model_validate(overview.ai, from_attributes=True),
            items=[ModerationItem.of(item) for item in overview.items],
        )


class ModerationSettings(BaseModel):
    mode: Mode


class Decision(BaseModel):
    status: Literal["approved", "rejected"]
    # optional corrected text for a compliment
    text: str | None = Field(default=None, min_length=3, max_length=MAX_COMPLIMENT)
