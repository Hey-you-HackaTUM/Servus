from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class DuelOutcome:
    winner_rating: float
    loser_rating: float
    rose: int
