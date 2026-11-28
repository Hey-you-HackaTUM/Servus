"""Admin app. Served inside the tailnet only: never expose it through Funnel."""

from fastapi import FastAPI

from app.api.router import admin_router, public_router
from app.web import serve_frontend

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(public_router)
app.include_router(admin_router)
serve_frontend(app, page="admin.html", paths=["/"], static_dirs=["assets", "data"])
