from typing import Self

from pydantic import BaseModel

from app.features.memes.schemas import ADMIN_MEDIA, picture_url
from app.features.moderation.models import Actor, Kind, ReviewedItem
from app.features.moderation.schemas.ai_check import AiCheck
from app.features.moderation.schemas.log_entry import LogEntry
from app.shared.models import Status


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
