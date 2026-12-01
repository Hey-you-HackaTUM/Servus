from pydantic import BaseModel

from app.features.moderation.models import Mode


class ModerationSettings(BaseModel):
    mode: Mode
