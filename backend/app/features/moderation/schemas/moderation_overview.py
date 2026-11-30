from typing import Self

from pydantic import BaseModel

from app.features.moderation.models import ReviewOverview
from app.features.moderation.schemas.ai_status import AiStatus
from app.features.moderation.schemas.moderation_item import ModerationItem


class ModerationOverview(BaseModel):
    ai: AiStatus
    items: list[ModerationItem]

    @classmethod
    def of(cls, overview: ReviewOverview) -> Self:
        return cls(
            ai=AiStatus.model_validate(overview.ai, from_attributes=True),
            items=[ModerationItem.of(item) for item in overview.items],
        )
