from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

# Codes are short and printable: letters, digits, dashes. Stored upper case.
TagCode = Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9-]{3,16}$")]


class NewTag(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    quest: str = Field(min_length=1, max_length=64)
    label: str = Field(default="", max_length=80)
    id: TagCode | None = None  # optional own code, e.g. "COFFEE"; otherwise a random one


class TagUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    quest: str | None = Field(default=None, min_length=1, max_length=64)
    label: str | None = Field(default=None, max_length=80)
    active: bool | None = None


class PublicTag(BaseModel):
    """What a phone learns after scanning: which quest to show. Nothing else."""

    id: str
    quest: str
    label: str
    url: str


class Tag(PublicTag):
    active: bool
    created_at: int  # milliseconds since epoch
    scans: int
    last_scan: int | None
