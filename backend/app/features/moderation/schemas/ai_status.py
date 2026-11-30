from pydantic import BaseModel

from app.features.moderation.models import Mode


class AiStatus(BaseModel):
    enabled: bool  # false: no API key, everything is reviewed by people
    mode: Mode
    model: str
