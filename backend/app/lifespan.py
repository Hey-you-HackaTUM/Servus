"""Background work that runs while an app is up."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import settings
from app.services import ai_check, moderation


@asynccontextmanager
async def moderation_worker(_: FastAPI) -> AsyncIterator[None]:
    stop = moderation.start_workers() if settings.moderation_worker and ai_check.enabled() else None
    yield
    if stop:
        stop.set()
