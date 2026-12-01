from typing import Self

from pydantic import BaseModel

from app.features.memes.models import MemeRecord
from app.features.memes.schemas.picture_url import PUBLIC_MEDIA, picture_url


class Meme(BaseModel):
    id: str
    src: str
    title: str
    rating: float
    wins: int
    duels: int

    @classmethod
    def public(cls, meme: MemeRecord) -> Self:
        """As everyone sees it. Titles stay private for now (file names and captions can contain
        names); the field stays, empty, so pages that are already open keep working."""
        return cls(
            id=meme.id,
            src=picture_url(meme.image, PUBLIC_MEDIA),
            title="",
            rating=round(meme.rating, 1),
            wins=meme.wins,
            duels=meme.duels,
        )
