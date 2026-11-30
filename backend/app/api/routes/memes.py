"""Meme battle: the board, votes and uploads for everyone; managing memes for the quest desk."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.api.rate_limit import limit
from app.api.routes.challenges import ensure_active
from app.api.uploads import store_upload
from app.schemas.common import MAX_TITLE, Accepted, Done, one_line
from app.schemas.memes import AdminMeme, MemeBoard, MemeUpdate, Vote, VoteResult
from app.services import challenges, media, memes, moderation

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


# ---------- public ----------


@public.get("/memes", response_model=MemeBoard)
def get_meme_board() -> dict:
    return memes.board()


@public.post("/memes", status_code=201, response_model=Accepted, dependencies=[Depends(limit("meme", 10))])
def upload_meme(
    image: Annotated[UploadFile, File()],
    title: Annotated[str, Form(max_length=MAX_TITLE)] = "",
) -> Accepted:
    ensure_active("memes")
    if not challenges.get("memes")["visitor_uploads"]:
        raise HTTPException(403, "Uploads are closed for this challenge.")
    if memes.pending_count() >= memes.MAX_PENDING:
        raise HTTPException(503, "The review queue is full. Try again later.")
    # Titles are not used for now: they could carry names. The field stays for pages that are still open.
    meme = memes.add("", store_upload(image), "pending")
    moderation.submitted("meme", meme["id"])
    return Accepted(status="pending")


@public.post("/memes/vote", response_model=VoteResult, dependencies=[Depends(limit("vote", 600))])
def vote_meme(vote: Vote) -> VoteResult:
    ensure_active("memes")
    counted = memes.vote(vote.winner_id, vote.loser_id, vote.voter_id)
    if counted is None:
        raise HTTPException(404, "Meme not found")
    return VoteResult(counted=counted)


@public.get("/media/{name}", response_class=FileResponse)
def get_media(name: str) -> FileResponse:
    """Uploaded pictures, only once they are approved."""
    path = media.path_of(name)
    if path is None or not memes.is_public_image(name):
        raise HTTPException(404, "Picture not found")
    # short cache, so a removed picture disappears soon
    return FileResponse(path, headers={"Cache-Control": "public, max-age=300"})


# ---------- quest desk ----------


@admin.get("/memes", response_model=list[AdminMeme])
def list_memes() -> list[dict]:
    return memes.all_for_admin()


@admin.post("/memes", status_code=201, response_model=AdminMeme)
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


@admin.patch("/memes/{meme_id}", response_model=AdminMeme)
def update_meme(meme_id: str, changes: MemeUpdate) -> dict:
    if changes.status in ("approved", "rejected"):
        moderation.decide("meme", meme_id, changes.status)
    meme = memes.update(meme_id, changes.model_dump())
    if meme is None:
        raise HTTPException(404, "Meme not found")
    return meme


@admin.delete("/memes/{meme_id}", response_model=Done)
def delete_meme(meme_id: str) -> Done:
    if not memes.delete(meme_id):
        raise HTTPException(404, "Meme not found")
    moderation.forget("meme", meme_id)
    return Done()


@admin.get("/media/{name}", response_class=FileResponse)
def get_admin_media(name: str) -> FileResponse:
    path = media.path_of(name)
    if path is None:
        raise HTTPException(404, "Picture not found")
    return FileResponse(path)
