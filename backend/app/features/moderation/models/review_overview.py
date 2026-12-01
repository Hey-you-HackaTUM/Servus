from dataclasses import dataclass

from app.features.moderation.models.ai_setup import AiSetup
from app.features.moderation.models.reviewed_item import ReviewedItem


@dataclass(frozen=True, slots=True)
class ReviewOverview:
    ai: AiSetup
    items: list[ReviewedItem]  # newest first
