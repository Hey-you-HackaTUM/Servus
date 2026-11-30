from dataclasses import dataclass
from typing import Literal

# Visitor submissions start as "pending" and are public only once "approved".
Status = Literal["pending", "approved", "rejected"]


@dataclass(frozen=True, slots=True)
class Submission:
    """What a review needs to know about a submitted item, whatever its kind."""

    id: str
    text: str  # the compliment, or the title of a meme
    status: Status
    created_at: int
    image: str | None = None  # the stored picture of a meme
