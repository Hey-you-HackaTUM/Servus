"""Admin app. Served inside the tailnet only: never expose it through Funnel."""

from fastapi import FastAPI

from app.api.errors import install_error_handlers
from app.api.router import admin_router, public_router
from app.limits import BodyLimit
from app.web import serve_frontend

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
