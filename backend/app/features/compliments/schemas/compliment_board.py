from pydantic import BaseModel

from app.features.compliments.schemas.compliment import Compliment


class ComplimentBoard(BaseModel):
    total: int
    items: list[Compliment]  # newest first
