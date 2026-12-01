from dataclasses import dataclass

from app.features.memes.models.duel import Duel
from app.features.memes.models.meme_record import MemeRecord


@dataclass(frozen=True, slots=True)
class Scoreboard:
    memes: list[MemeRecord]  # approved ones, best first
    votes: int
    last_duel: Duel | None
