"""QR tags. A printed sticker carries <public_url>/<code> (e.g. /coffee); the page asks here what to show."""

from fastapi import APIRouter, Depends, HTTPException, Response

from app.config import settings
from app.models.tags import NewTag, PublicTag, Tag, TagCode, TagUpdate
from app.services import qr, tags
from app.services.rate_limit import limit

public = APIRouter(prefix="/tags", tags=["tags"])
admin = APIRouter(prefix="/admin/tags", tags=["admin"])


def tag_url(code: str) -> str:
    return f"{settings.public_url.rstrip('/')}/{code.lower()}"


def with_url(tag: dict) -> dict:
    return {**tag, "url": tag_url(tag["id"])}


def found(tag: dict | None) -> dict:
    if tag is None:
        raise HTTPException(404, "Unknown sticker")
    return with_url(tag)


# ---------- public: what phones call ----------


@public.get("/{code}", response_model=PublicTag)
def resolve_tag(code: TagCode) -> dict:
    tag = tags.get_tag(code)
    if tag is None or not tag["active"]:
        raise HTTPException(404, "This sticker is not active")
    return with_url(tag)


@public.post("/{code}/scans", status_code=204, dependencies=[Depends(limit("scan", 120))])
def count_tag_scan(code: TagCode) -> Response:
    if not tags.add_scan(code):
        raise HTTPException(404, "This sticker is not active")
    return Response(status_code=204)


@public.get("/{code}/qr.svg", response_class=Response)
def get_tag_qr(code: TagCode, download: bool = False) -> Response:
    """The sticker's QR code (also shown on the event screen). Only reveals the sticker's address."""
    tag = found(tags.get_tag(code))
    headers = {"Content-Disposition": f'attachment; filename="sticker-{tag["id"].lower()}.svg"'} if download else {}
    return Response(qr.sticker_svg(tag["url"]), media_type="image/svg+xml", headers=headers)


# ---------- admin: the quest desk ----------


@admin.get("", response_model=list[Tag])
def list_tags(quest: str | None = None) -> list[dict]:
    return [with_url(t) for t in tags.list_tags(quest)]


@admin.post("", response_model=Tag, status_code=201)
def create_tag(new: NewTag) -> dict:
    tag = tags.create_tag(new.quest, new.label, new.id)
    if tag is None:
        raise HTTPException(409, "This code is taken or reserved")
    return with_url(tag)


@admin.patch("/{code}", response_model=Tag)
def update_tag(code: TagCode, changes: TagUpdate) -> dict:
    return found(tags.update_tag(code, changes.model_dump()))
