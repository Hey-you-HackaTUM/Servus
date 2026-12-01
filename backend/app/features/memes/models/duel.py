from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Duel:
    """One counted vote: the funnier of two memes."""

    winner: str
    loser: str
    at: int
    rose: int  # places the winner moved up
