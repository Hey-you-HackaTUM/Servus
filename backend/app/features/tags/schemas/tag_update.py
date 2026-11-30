from pydantic import BaseModel, ConfigDict, Field


class TagUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    quest: str | None = Field(default=None, min_length=1, max_length=64)
    label: str | None = Field(default=None, max_length=80)
    active: bool | None = None
