from dataclasses import dataclass

from app.features.moderation.models.vocabulary import Mode


@dataclass(frozen=True, slots=True)
class AiSetup:
    enabled: bool  # false: no API key, everything is reviewed by people
    mode: Mode
    model: str
