from dataclasses import asdict
from typing import Self

from pydantic import BaseModel

from app.features.memes.models import Scoreboard
from app.features.memes.schemas.duel import Duel
from app.features.memes.schemas.meme import Meme


class MemeBoard(BaseModel):
    memes: list[Meme]
    votes: int
    last_duel: Duel | None

    @classmethod
    def of(cls, board: Scoreboard) -> Self:
        return cls(
            memes=[Meme.public(meme) for meme in board.memes],
            votes=board.votes,
            last_duel=Duel(**asdict(board.last_duel)) if board.last_duel else None,
        )
