from dataclasses import dataclass

from app.features.compliments.models.compliment_record import ComplimentRecord


@dataclass(frozen=True, slots=True)
class ComplimentWall:
    total: int  # all approved compliments
    items: list[ComplimentRecord]  # the newest of them
