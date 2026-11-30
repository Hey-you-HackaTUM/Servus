"""Rejects oversized requests before they are read."""

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Receive, Scope, Send

from app.infrastructure.media import MAX_UPLOAD_BYTES

MAX_BODY = MAX_UPLOAD_BYTES + 64 * 1024  # picture plus form overhead


class BodyLimit:
    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        headers = dict(scope["headers"])
        length = headers.get(b"content-length")
        if b"transfer-encoding" in headers:  # size unknown in advance
            response = JSONResponse({"detail": "Content-Length required"}, 411)
        elif length is not None and (not length.isdigit() or int(length) > MAX_BODY):
            response = JSONResponse({"detail": "Request too large"}, 413)
        else:  # a body without length or chunking doesn't exist in HTTP/1.1
            await self.app(scope, receive, send)
            return
        await response(scope, receive, send)
