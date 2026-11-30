from pydantic import BaseModel, Field, field_validator

from app.shared.helpers import one_line
from app.shared.models import Status

MAX_COMPLIMENT = 160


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
