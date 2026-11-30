from typing import Self

from app.features.memes.models import MemeRecord
from app.features.memes.schemas.meme import Meme
from app.features.memes.schemas.picture_url import ADMIN_MEDIA, picture_url
from app.shared.models import Status


class AdminMeme(Meme):
    status: Status
    created_at: int

    @classmethod
    def of(cls, meme: MemeRecord) -> Self:
        return cls(
            id=meme.id,
            src=picture_url(meme.image, ADMIN_MEDIA),
            title=meme.title,
            rating=round(meme.rating, 1),
            wins=meme.wins,
            duels=meme.duels,
            status=meme.status,
            created_at=meme.created_at,
        )
