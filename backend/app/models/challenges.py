from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

Slug = Literal["meme", "coffee", "compliments"]
EntryChallenge = Literal["meme", "compliments"]
CupSize = Literal["espresso", "cup", "mug"]

MAX_TEXT = 140


class EntryText(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    text: str = Field(min_length=3, max_length=MAX_TEXT)

    @field_validator("text")
    @classmethod
    def single_line(cls, value: str) -> str:
        return " ".join(value.split())


class NewEntry(EntryText):
    challenge: EntryChallenge


class NewCup(BaseModel):
    size: CupSize


class ChallengeUpdate(BaseModel):
    paused: bool


class Entry(BaseModel):
    id: int
    challenge: EntryChallenge
    text: str
    status: Literal["pending", "approved"]
    created_at: int  # milliseconds since epoch
    reactions: int
