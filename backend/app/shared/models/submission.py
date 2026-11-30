from dataclasses import dataclass

from app.shared.models.status import Status


@dataclass(frozen=True, slots=True)
class Submission:
    """What a review needs to know about a submitted item, whatever its kind."""

    id: str
    text: str  # the compliment, or the title of a meme
    status: Status
    created_at: int
    image: str | None = None  # the stored picture of a meme
