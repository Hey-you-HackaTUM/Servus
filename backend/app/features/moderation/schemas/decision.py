from typing import Literal

from pydantic import BaseModel, Field

from app.features.compliments.schemas import MAX_COMPLIMENT


class Decision(BaseModel):
    status: Literal["approved", "rejected"]
    # optional corrected text for a compliment
    text: str | None = Field(default=None, min_length=3, max_length=MAX_COMPLIMENT)
