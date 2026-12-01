from pydantic import BaseModel, ConfigDict, Field

from app.features.tags.schemas.tag_code import TagCode


class NewTag(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    quest: str = Field(min_length=1, max_length=64)
    label: str = Field(default="", max_length=80)
    id: TagCode | None = None  # optional own code, e.g. "COFFEE"; otherwise a random one
