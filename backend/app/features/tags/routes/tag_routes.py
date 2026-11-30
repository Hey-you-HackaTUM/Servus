"""QR tags. A printed sticker carries <public_url>/<code> (e.g. /coffee); the page asks here what to show."""

from dataclasses import asdict

from fastapi import APIRouter, Depends, Response

from app.config import settings
from app.features.tags.models import TagRecord
from app.features.tags.schemas import NewTag, PublicTag, Tag, TagCode, TagUpdate
from app.features.tags.services import qr_code, tag_service
from app.infrastructure.rate_limit import limit

public = APIRouter(prefix="/tags", tags=["tags"])
admin = APIRouter(prefix="/admin/tags", tags=["admin"])


def tag_url(code: str) -> str:
    return f"{settings.public_url.rstrip('/')}/{code.lower()}"


def with_url(tag: TagRecord) -> Tag:
    return Tag(**asdict(tag), url=tag_url(tag.id))


# ---------- public: what phones call ----------


@public.get("/{code}", response_model=PublicTag)
def resolve_tag(code: TagCode) -> PublicTag:
    tag = tag_service.active_tag(code)
    return PublicTag(id=tag.id, quest=tag.quest, label=tag.label, url=tag_url(tag.id))


@public.post("/{code}/scans", status_code=204, dependencies=[Depends(limit("scan", 120))])
def count_tag_scan(code: TagCode) -> Response:
    tag_service.add_scan(code)
    return Response(status_code=204)


@public.get("/{code}/qr.svg", response_class=Response)
def get_tag_qr(code: TagCode, download: bool = False) -> Response:
    """The sticker's QR code (also shown on the event screen). Only reveals the sticker's address."""
    tag = tag_service.require_tag(code)
    headers = {"Content-Disposition": f'attachment; filename="sticker-{tag.id.lower()}.svg"'} if download else {}
    return Response(qr_code.sticker_svg(tag_url(tag.id)), media_type="image/svg+xml", headers=headers)


# ---------- admin: the quest desk ----------


@admin.get("", response_model=list[Tag])
def list_tags(quest: str | None = None) -> list[Tag]:
    return [with_url(tag) for tag in tag_service.list_tags(quest)]


@admin.post("", response_model=Tag, status_code=201)
def create_tag(new: NewTag) -> Tag:
    return with_url(tag_service.create_tag(new.quest, new.label, new.id))


@admin.patch("/{code}", response_model=Tag)
def update_tag(code: TagCode, changes: TagUpdate) -> Tag:
    return with_url(tag_service.update_tag(code, changes.quest, changes.label, changes.active))
