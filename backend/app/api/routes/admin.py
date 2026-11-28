"""Quest desk routes. Only part of the admin app, which is never exposed to the internet."""

from typing import Annotated

from fastapi import APIRouter, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.api.uploads import store_upload
from app.config import settings
from app.models.challenges import (
    MAX_TITLE,
    AdminCompliment,
    AdminConfig,
    AdminMeme,
    Challenge,
    ChallengeUpdate,
    CoffeeStats,
    ComplimentText,
    Done,
    MemeUpdate,
    Slug,
    one_line,
)
from app.models.moderation import Decision, Kind, ModerationOverview, ModerationSettings
from app.services import challenges, coffee, compliments, media, memes, moderation

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/config", response_model=AdminConfig)
def get_admin_config() -> AdminConfig:
    return AdminConfig(public_url=settings.public_url)


@router.patch("/challenges/{slug}", response_model=Challenge)
def update_challenge(slug: Slug, changes: ChallengeUpdate) -> dict:
    return challenges.update(slug, changes.model_dump())


# ---------- memes ----------


@router.get("/memes", response_model=list[AdminMeme])
def list_memes() -> list[dict]:
    return memes.all_for_admin()


@router.post("/memes", status_code=201, response_model=AdminMeme)
def add_meme(
    image: Annotated[UploadFile, File()],
    # A custom header forces browsers to ask first (CORS preflight), so no other website
    # can make a team member's browser upload something.
    x_quest_desk: Annotated[str, Header()],
    title: Annotated[str, Form(max_length=MAX_TITLE)] = "",
) -> dict:
    """Memes added by the team are live right away."""
    meme = memes.add(one_line(title), store_upload(image), "approved")
    moderation.submitted("meme", meme["id"], by="team")
    return meme


@router.patch("/memes/{meme_id}", response_model=AdminMeme)
def update_meme(meme_id: str, changes: MemeUpdate) -> dict:
    if changes.status in ("approved", "rejected"):
        moderation.decide("meme", meme_id, changes.status)
    meme = memes.update(meme_id, changes.model_dump())
    if meme is None:
        raise HTTPException(404, "Meme not found")
    return meme


@router.delete("/memes/{meme_id}", response_model=Done)
def delete_meme(meme_id: str) -> Done:
    if not memes.delete(meme_id):
        raise HTTPException(404, "Meme not found")
    moderation.forget("meme", meme_id)
    return Done()


@router.get("/media/{name}", response_class=FileResponse)
def get_admin_media(name: str) -> FileResponse:
    path = media.path_of(name)
    if path is None:
        raise HTTPException(404, "Picture not found")
    return FileResponse(path)


# ---------- compliments ----------


@router.get("/compliments", response_model=list[AdminCompliment])
def list_compliments() -> list[dict]:
    return compliments.all_for_admin()


@router.post("/compliments/{compliment_id}/approve", response_model=Done)
def approve_compliment(compliment_id: str, body: ComplimentText) -> Done:
    if not moderation.decide("compliment", compliment_id, "approved", body.text):
        raise HTTPException(404, "Compliment not found")
    return Done()


@router.delete("/compliments/{compliment_id}", response_model=Done)
def delete_compliment(compliment_id: str) -> Done:
    if not compliments.delete(compliment_id):
        raise HTTPException(404, "Compliment not found")
    moderation.forget("compliment", compliment_id)
    return Done()


# ---------- moderation: everything submitted, with the AI's advice and every decision ----------


@router.get("/moderation", response_model=ModerationOverview)
def get_moderation() -> dict:
    return moderation.overview()


@router.put("/moderation/settings", response_model=ModerationSettings)
def update_moderation_settings(settings_: ModerationSettings) -> ModerationSettings:
    moderation.set_mode(settings_.mode)
    return settings_


@router.post("/moderation/{kind}/{item_id}/decision", response_model=Done)
def decide_item(kind: Kind, item_id: str, decision: Decision) -> Done:
    text = decision.text if kind == "compliment" else None
    if not moderation.decide(kind, item_id, decision.status, text):
        raise HTTPException(404, "Not found")
    return Done()


@router.post("/moderation/{kind}/{item_id}/recheck", response_model=Done)
def recheck_item(kind: Kind, item_id: str, x_quest_desk: Annotated[str, Header()]) -> Done:
    if not moderation.recheck(kind, item_id):
        raise HTTPException(404, "Not found")
    return Done()


# ---------- coffee ----------


@router.delete("/coffee/latest", response_model=CoffeeStats)
def remove_latest_coffee() -> dict:
    return coffee.remove_latest()
