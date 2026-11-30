from dataclasses import asdict
from typing import Self

from pydantic import BaseModel, ConfigDict, Field

from app.features.memes.models import MemeRecord, Scoreboard
from app.shared.models import Status
from app.shared.schemas import MAX_TITLE

PUBLIC_MEDIA = "/api/media"
ADMIN_MEDIA = "/api/admin/media"


def picture_url(image: str, media_base: str) -> str:
    """Starter memes ship with the frontend ("/memes/..."); uploaded pictures are served by the API."""
    return image if image.startswith("/") else f"{media_base}/{image}"


class Meme(BaseModel):
    id: str
    src: str
    title: str
    rating: float
    wins: int
    duels: int

    @classmethod
    def public(cls, meme: MemeRecord) -> Self:
        """As everyone sees it. Titles stay private for now (file names and captions can contain
        names); the field stays, empty, so pages that are already open keep working."""
        return cls(
            id=meme.id,
            src=picture_url(meme.image, PUBLIC_MEDIA),
            title="",
            rating=round(meme.rating, 1),
            wins=meme.wins,
            duels=meme.duels,
        )


class Duel(BaseModel):
    winner: str
    loser: str
    at: int
    rose: int  # places the winner moved up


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


class Vote(BaseModel):
    winner_id: str = Field(max_length=32)
    loser_id: str = Field(max_length=32)
    # random id made by the browser, only used to count each pair once per device
    voter_id: str = Field(min_length=8, max_length=64, pattern=r"^[A-Za-z0-9-]+$")


class VoteResult(BaseModel):
    counted: bool


class AdminMeme(Meme):
    status: Status
    created_at: int

    @classmethod
    def of(cls, meme: MemeRecord) -> Self:
        return cls(
            id=meme.id,
            src=picture_url(meme.image, ADMIN_MEDIA),
            title=meme.title,
            rating=round(meme.rating, 1),
            wins=meme.wins,
            duels=meme.duels,
            status=meme.status,
            created_at=meme.created_at,
        )


class MemeUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str | None = Field(default=None, max_length=MAX_TITLE)
    status: Status | None = None
