"""Meme battle: the board, votes and uploads for everyone; managing memes for the quest desk."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Header, UploadFile
from fastapi.responses import FileResponse

from app.features.memes import service as memes
from app.features.memes import voting
from app.features.memes.schemas import AdminMeme, MemeBoard, MemeUpdate, Vote, VoteResult
from app.features.moderation import submissions
from app.infrastructure import media
from app.infrastructure.rate_limit import limit
from app.infrastructure.uploads import store_upload
from app.shared.helpers import one_line
from app.shared.schemas import MAX_TITLE, Accepted, Done

public = APIRouter(tags=["challenges"])
admin = APIRouter(prefix="/admin", tags=["admin"])


# ---------- public ----------


@public.get("/memes", response_model=MemeBoard)
def get_meme_board() -> MemeBoard:
    return MemeBoard.of(memes.board())


@public.post("/memes", status_code=201, response_model=Accepted, dependencies=[Depends(limit("meme", 10))])
def upload_meme(
    image: Annotated[UploadFile, File()],
    # Not used for now: a title could carry names. The field stays for pages that are still open.
    title: Annotated[str, Form(max_length=MAX_TITLE)] = "",
) -> Accepted:
    submissions.ensure_meme_uploads_open()
    submissions.submit_meme(store_upload(image))
    return Accepted(status="pending")


@public.post("/memes/vote", response_model=VoteResult, dependencies=[Depends(limit("vote", 600))])
def vote_meme(vote: Vote) -> VoteResult:
    return VoteResult(counted=voting.vote(vote.winner_id, vote.loser_id, vote.voter_id))


@public.get("/media/{name}", response_class=FileResponse)
def get_media(name: str) -> FileResponse:
    """Uploaded pictures, only once they are approved."""
    # short cache, so a removed picture disappears soon
    return FileResponse(memes.public_picture(name), headers={"Cache-Control": "public, max-age=300"})


# ---------- quest desk ----------


@admin.get("/memes", response_model=list[AdminMeme])
def list_memes() -> list[AdminMeme]:
    return [AdminMeme.of(meme) for meme in memes.all_for_admin()]


@admin.post("/memes", status_code=201, response_model=AdminMeme)
def add_meme(
    image: Annotated[UploadFile, File()],
    # A custom header forces browsers to ask first (CORS preflight), so no other website
    # can make a team member's browser upload something.
    x_quest_desk: Annotated[str, Header()],
    title: Annotated[str, Form(max_length=MAX_TITLE)] = "",
) -> AdminMeme:
    """Memes added by the team are live right away."""
    return AdminMeme.of(submissions.add_team_meme(one_line(title), store_upload(image)))


@admin.patch("/memes/{meme_id}", response_model=AdminMeme)
def update_meme(meme_id: str, changes: MemeUpdate) -> AdminMeme:
    return AdminMeme.of(submissions.edit_meme(meme_id, changes.title, changes.status))


@admin.delete("/memes/{meme_id}", response_model=Done)
def delete_meme(meme_id: str) -> Done:
    submissions.remove_meme(meme_id)
    return Done()


@admin.get("/media/{name}", response_class=FileResponse)
def get_admin_media(name: str) -> FileResponse:
    return FileResponse(media.require(name))
