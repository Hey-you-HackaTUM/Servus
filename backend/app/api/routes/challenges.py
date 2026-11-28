"""Public challenge routes. Reachable by anyone on the internet."""

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.api.uploads import store_upload
from app.models.challenges import (
    MAX_TITLE,
    Accepted,
    AiCheckInfo,
    ChallengeList,
    CoffeeStats,
    ComplimentBoard,
    ComplimentText,
    MemeBoard,
    Vote,
    VoteResult,
    one_line,
)
from app.services import challenges, coffee, compliments, media, memes, moderation
from app.services.rate_limit import limit

router = APIRouter(tags=["challenges"])


def ensure_active(slug: str) -> None:
    if challenges.is_paused(slug):
        raise HTTPException(409, "This challenge is taking a break.")


@router.get("/ai-check", response_model=AiCheckInfo)
def get_ai_check_info() -> AiCheckInfo:
    """So the forms can say honestly who looks at a submission."""
    status = moderation.ai_status()
    return AiCheckInfo(automatic=status["enabled"] and status["mode"] == "auto", used=status["enabled"])


@router.get("/challenges", response_model=ChallengeList)
def get_challenges() -> dict:
    return challenges.get_all()


# ---------- memes ----------


@router.get("/memes", response_model=MemeBoard)
def get_meme_board() -> dict:
    return memes.board()


@router.post(
    "/memes", status_code=201, response_model=Accepted, dependencies=[Depends(limit("meme", 10))]
)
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


@router.post(
    "/memes/vote", response_model=VoteResult, dependencies=[Depends(limit("vote", 600))]
)
def vote_meme(vote: Vote) -> VoteResult:
    ensure_active("memes")
    counted = memes.vote(vote.winner_id, vote.loser_id, vote.voter_id)
    if counted is None:
        raise HTTPException(404, "Meme not found")
    return VoteResult(counted=counted)


@router.get("/media/{name}", response_class=FileResponse)
def get_media(name: str) -> FileResponse:
    """Uploaded pictures, only once they are approved."""
    path = media.path_of(name)
    if path is None or not memes.is_public_image(name):
        raise HTTPException(404, "Picture not found")
    # short cache, so a removed picture disappears soon
    return FileResponse(path, headers={"Cache-Control": "public, max-age=300"})


# ---------- compliments ----------


@router.get("/compliments", response_model=ComplimentBoard)
def get_compliments() -> dict:
    return compliments.board()


@router.post(
    "/compliments",
    status_code=201,
    response_model=Accepted,
    dependencies=[Depends(limit("compliment", 30))],
)
def send_compliment(compliment: ComplimentText) -> Accepted:
    ensure_active("compliments")
    compliment_id = compliments.add(compliment.text)
    if compliment_id is None:
        raise HTTPException(503, "The review queue is full. Try again later.")
    moderation.submitted("compliment", compliment_id)
    return Accepted(status="pending")


# ---------- coffee ----------


@router.get("/coffee", response_model=CoffeeStats)
def get_coffee() -> dict:
    return coffee.stats()


@router.post(
    "/coffee", status_code=201, response_model=CoffeeStats, dependencies=[Depends(limit("coffee", 40))]
)
def count_coffee() -> dict:
    ensure_active("coffee")
    return coffee.add()
