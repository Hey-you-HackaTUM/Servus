"""Serves the built frontend (frontend/dist), so one server answers both the API and the pages.

Every page address (/s/<code>, /screen, ...) gets index.html; the app picks the page itself.
In development Vite serves the frontend instead and this does nothing.
"""

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

from app.config import BACKEND_DIR

DIST = BACKEND_DIR.parent / "frontend" / "dist"


def mount_frontend(app: FastAPI) -> None:
    if not (DIST / "index.html").is_file():
        return

    @app.get("/{path:path}", include_in_schema=False)
    def page(path: str) -> FileResponse:
        if path.startswith("api/"):
            raise HTTPException(404)
        file = (DIST / path).resolve()
        if path and file.is_file() and DIST.resolve() in file.parents:
            return FileResponse(file)
        if "." in path.rsplit("/", 1)[-1]:  # a missing file (script, image), not a page
            raise HTTPException(404)
        return FileResponse(DIST / "index.html")
