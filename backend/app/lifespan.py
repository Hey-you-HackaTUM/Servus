"""Background work that runs while an app is up."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.features.moderation.services import ai_check_service, ai_review_service


@asynccontextmanager
async def moderation_worker(_: FastAPI) -> AsyncIterator[None]:
    stop = ai_review_service.start_workers() if settings.moderation_worker and ai_check_service.enabled() else None
    yield
    if stop:
        stop.set()
