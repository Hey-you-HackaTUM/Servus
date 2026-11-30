"""Admin app. Served inside the tailnet only: never expose it through Funnel."""

from fastapi import FastAPI

from app.infrastructure.body_limit import BodyLimit
from app.infrastructure.error_handlers import install_error_handlers
from app.infrastructure.web import serve_frontend
from app.router import admin_router, public_router

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(public_router)
app.include_router(admin_router)
app.add_middleware(BodyLimit)
install_error_handlers(app)
serve_frontend(
    app,
    pages={"/": "admin.html", "/screen": "index.html"},
    static_dirs=["assets", "data", "memes"],
    sticker_page="index.html",  # also used by the desk's preview (/preview)
)
