"""Serves the built frontend next to the API."""

import re
from collections.abc import Callable

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings

# A sticker opens <host>/<code>, e.g. /coffee (same format as TagCode in app/features/tags/schemas/tag_code.py)
STICKER_CODE = re.compile(r"[A-Za-z0-9-]{3,16}")


def serve_frontend(
    app: FastAPI, pages: dict[str, str], static_dirs: list[str], sticker_page: str | None = None
) -> None:
    """Serve `pages` (address -> HTML file). With `sticker_page`, every other address that
    looks like a sticker code gets that file. Call after all API routes are included.
    """
    dist = settings.frontend_dist

    for name in static_dirs:
        app.mount(f"/{name}", StaticFiles(directory=dist / name, check_dir=False), name=name)

    def html(file: str) -> FileResponse:
        path = settings.frontend_dist / file
        if not path.is_file():
            raise HTTPException(503, "Frontend is not built. Run: npm run build")
        return FileResponse(path, headers={"Cache-Control": "no-cache"})

    def route(address: str, endpoint: Callable[..., FileResponse]) -> None:
        # HEAD as well: many uptime monitors use it
        app.api_route(address, methods=["GET", "HEAD"], include_in_schema=False)(endpoint)

    for address, file in pages.items():
        route(address, lambda file=file: html(file))

    @app.get("/favicon.svg", include_in_schema=False)
    def favicon() -> FileResponse:
        return FileResponse(dist / "favicon.svg")

    if sticker_page:

        def sticker(code: str) -> FileResponse:
            if code.lower() == "api" or not STICKER_CODE.fullmatch(code):
                raise HTTPException(404)
            return html(sticker_page)

        route("/s/{code}", sticker)  # older links
        route("/{code}", sticker)  # last, so all other addresses win
