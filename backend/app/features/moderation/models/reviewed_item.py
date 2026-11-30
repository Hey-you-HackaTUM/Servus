from dataclasses import dataclass

from app.features.moderation.models.history_entry import HistoryEntry
from app.features.moderation.models.review_record import ReviewRecord
from app.features.moderation.models.vocabulary import Kind
from app.shared.models import Status


@dataclass(frozen=True, slots=True)
class ReviewedItem:
    """A submission with everything the quest desk shows about its review."""

    kind: Kind
    id: str
    text: str
    image: str | None  # stored picture name of a meme
    status: Status
    created_at: int
    review: ReviewRecord
    history: list[HistoryEntry]
