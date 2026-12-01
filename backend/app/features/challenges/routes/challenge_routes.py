"""The challenges themselves: their texts, live or paused, and what the forms may promise."""

from fastapi import APIRouter

from app.config import settings
from app.features.challenges.models import ChallengeRecord, Slug
from app.features.challenges.schemas import AdminConfig, AiCheckInfo, Challenge, ChallengeList, ChallengeUpdate
from app.features.challenges.services import challenge_service
from app.features.moderation.services import moderation_service

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


@public.get("/ai-check", response_model=AiCheckInfo)
def get_ai_check_info() -> AiCheckInfo:
    """So the forms can say honestly who looks at a submission."""
    ai = moderation_service.ai_status()
    return AiCheckInfo(automatic=ai.enabled and ai.mode == "auto", used=ai.enabled)


@public.get("/challenges", response_model=ChallengeList)
def get_challenges() -> dict[Slug, ChallengeRecord]:
    return challenge_service.get_all()


@admin.get("/config", response_model=AdminConfig)
def get_admin_config() -> AdminConfig:
    return AdminConfig(public_url=settings.public_url)


@admin.patch("/challenges/{slug}", response_model=Challenge)
def update_challenge(slug: Slug, changes: ChallengeUpdate) -> ChallengeRecord:
    return challenge_service.update(slug, changes.paused, changes.title, changes.instruction, changes.visitor_uploads)
