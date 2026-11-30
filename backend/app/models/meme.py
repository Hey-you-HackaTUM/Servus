from dataclasses import dataclass

from app.models.common import Status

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


@dataclass(frozen=True, slots=True)
class Duel:
    """One counted vote: the funnier of two memes."""

    winner: str
    loser: str
    at: int
    rose: int  # places the winner moved up


@dataclass(frozen=True, slots=True)
class DuelOutcome:
    winner_rating: float
    loser_rating: float
    rose: int


@dataclass(frozen=True, slots=True)
class Scoreboard:
    memes: list[MemeRecord]  # approved ones, best first
    votes: int
    last_duel: Duel | None
