from pydantic import BaseModel, ConfigDict, Field

from app.shared.schemas import MAX_TITLE


class ChallengeUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    paused: bool | None = None
    title: str | None = Field(default=None, min_length=3, max_length=MAX_TITLE)
    instruction: str | None = Field(default=None, max_length=160)
    visitor_uploads: bool | None = None
