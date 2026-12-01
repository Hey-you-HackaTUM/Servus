from dataclasses import dataclass

from app.features.moderation.models.ai_advice import AiAdvice
from app.features.moderation.models.vocabulary import Actor


@dataclass(frozen=True, slots=True)
class ReviewRecord:
    """The AI's advice for one item and who decided about it."""

    checking: bool  # the AI check is still running
    ai: AiAdvice | None
    decided_by: Actor | None
    decided_at: int | None
