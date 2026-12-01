"""Quest desk: everything submitted, with the AI's advice and every decision."""

from typing import Annotated

from fastapi import APIRouter, Header

from app.features.moderation.models import Kind
from app.features.moderation.schemas import Decision, ModerationOverview, ModerationSettings
from app.features.moderation.services import moderation_service
from app.shared.schemas import Done

admin = APIRouter(prefix="/admin", tags=["admin"])


@admin.get("/moderation", response_model=ModerationOverview)
def get_moderation() -> ModerationOverview:
    return ModerationOverview.of(moderation_service.overview())


@admin.put("/moderation/settings", response_model=ModerationSettings)
def update_moderation_settings(settings_: ModerationSettings) -> ModerationSettings:
    moderation_service.set_mode(settings_.mode)
    return settings_


@admin.post("/moderation/{kind}/{item_id}/decision", response_model=Done)
def decide_item(kind: Kind, item_id: str, decision: Decision) -> Done:
    # only a compliment can get a corrected text with the decision
    moderation_service.decide(kind, item_id, decision.status, decision.text if kind == "compliment" else None)
    return Done()


@admin.post("/moderation/{kind}/{item_id}/recheck", response_model=Done)
def recheck_item(kind: Kind, item_id: str, x_quest_desk: Annotated[str, Header()]) -> Done:
    moderation_service.recheck(kind, item_id)
    return Done()
