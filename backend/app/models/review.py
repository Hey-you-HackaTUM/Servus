from dataclasses import dataclass
from typing import Literal

from app.models.common import Status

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


@dataclass(frozen=True, slots=True)
class Submission:
    """What a review needs to know about a submitted item, whatever its kind."""

    id: str
    text: str  # the compliment, or the title of a meme
    status: Status
    created_at: int
    image: str | None = None  # the stored picture of a meme


@dataclass(frozen=True, slots=True)
class AiAdvice:
    decision: AiDecision
    category: Category
    reason: str
    model: str
    checked_at: int


@dataclass(frozen=True, slots=True)
class HistoryEntry:
    at: int
    by: Actor
    action: str
    note: str = ""


@dataclass(frozen=True, slots=True)
class ReviewRecord:
    """The AI's advice for one item and who decided about it."""

    checking: bool  # the AI check is still running
    ai: AiAdvice | None
    decided_by: Actor | None
    decided_at: int | None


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


@dataclass(frozen=True, slots=True)
class AiSetup:
    enabled: bool  # false: no API key, everything is reviewed by people
    mode: Mode
    model: str


@dataclass(frozen=True, slots=True)
class ReviewOverview:
    ai: AiSetup
    items: list[ReviewedItem]  # newest first
