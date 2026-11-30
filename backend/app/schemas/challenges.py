from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import MAX_TITLE

Slug = Literal["memes", "coffee", "compliments"]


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


class AiCheckInfo(BaseModel):
    used: bool  # submissions are sent to an AI service
    automatic: bool  # and it decides clear cases by itself


class AdminConfig(BaseModel):
    public_url: str
