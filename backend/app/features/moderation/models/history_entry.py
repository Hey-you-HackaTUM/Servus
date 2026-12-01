from dataclasses import dataclass

from app.features.moderation.models.vocabulary import Actor


@dataclass(frozen=True, slots=True)
class HistoryEntry:
    at: int
    by: Actor
    action: str
    note: str = ""
