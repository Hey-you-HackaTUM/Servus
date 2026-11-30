"""Background work that runs while an app is up."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.features.moderation import ai_check, ai_review


@asynccontextmanager
async def moderation_worker(_: FastAPI) -> AsyncIterator[None]:
    stop = ai_review.start_workers() if settings.moderation_worker and ai_check.enabled() else None
    yield
    if stop:
        stop.set()
