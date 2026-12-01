from dataclasses import dataclass

from app.shared.models import Status

START_RATING = 1000.0


@dataclass(frozen=True, slots=True)
class MemeRecord:
    id: str
    title: str
    image: str  # "/memes/..." for starter memes, otherwise an uploaded file name
    status: Status
    created_at: int  # milliseconds since epoch
    rating: float = START_RATING  # Elo
    wins: int = 0
    duels: int = 0
