"""Serves the built frontend next to the API."""

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings


def serve_frontend(app: FastAPI, page: str, paths: list[str], static_dirs: list[str]) -> None:
    """Serve `page` on the given paths. Call after all API routes are included."""
    dist = settings.frontend_dist

    for name in static_dirs:
        app.mount(f"/{name}", StaticFiles(directory=dist / name, check_dir=False), name=name)

    def html() -> FileResponse:
        if not (dist / page).is_file():
            raise HTTPException(503, "Frontend is not built. Run: npm run build")
        return FileResponse(dist / page, headers={"Cache-Control": "no-cache"})

    for path in paths:
        # HEAD as well: many uptime monitors use it
        app.api_route(path, methods=["GET", "HEAD"], include_in_schema=False)(html)

    @app.get("/favicon.svg", include_in_schema=False)
    def favicon() -> FileResponse:
        return FileResponse(dist / "favicon.svg")
