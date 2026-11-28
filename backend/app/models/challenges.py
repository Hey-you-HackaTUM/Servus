from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

Slug = Literal["memes", "coffee", "compliments"]
Status = Literal["pending", "approved", "rejected"]

MAX_COMPLIMENT = 160
MAX_TITLE = 60


def one_line(value: str) -> str:
    return " ".join(value.split())


class Challenge(BaseModel):
    slug: Slug
    title: str
    instruction: str
    paused: bool
    visitor_uploads: bool = True  # only used by the meme battle


class ChallengeList(BaseModel):
    memes: Challenge
    coffee: Challenge
    compliments: Challenge


class ChallengeUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    paused: bool | None = None
    title: str | None = Field(default=None, min_length=3, max_length=MAX_TITLE)
    instruction: str | None = Field(default=None, max_length=160)
    visitor_uploads: bool | None = None


class Accepted(BaseModel):
    """A submission was stored and waits for review."""

    status: Status


class AiCheckInfo(BaseModel):
    used: bool  # submissions are sent to an AI service
    automatic: bool  # and it decides clear cases by itself


class Done(BaseModel):
    ok: bool = True


# ---------- memes ----------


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


# ---------- compliments ----------


class ComplimentText(BaseModel):
    text: str = Field(min_length=3, max_length=MAX_COMPLIMENT)

    @field_validator("text", mode="before")
    @classmethod
    def clean(cls, value: object) -> object:
        return one_line(value) if isinstance(value, str) else value


class Compliment(BaseModel):
    id: str
    text: str
    created_at: int


class ComplimentBoard(BaseModel):
    total: int
    items: list[Compliment]  # newest first


class AdminCompliment(Compliment):
    status: Status


# ---------- coffee ----------


class CoffeeStats(BaseModel):
    total: int
    hours: list[int]  # cups per hour since the event started, oldest first, never empty


# ---------- admin ----------


class AdminConfig(BaseModel):
    public_url: str
