from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import MAX_TITLE, Status


class Meme(BaseModel):
    id: str
    src: str
    title: str
    rating: float
    wins: int
    duels: int


class Duel(BaseModel):
    winner: str
    loser: str
    at: int
    rose: int  # places the winner moved up


class MemeBoard(BaseModel):
    memes: list[Meme]
    votes: int
    last_duel: Duel | None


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


class MemeUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str | None = Field(default=None, max_length=MAX_TITLE)
    status: Status | None = None
