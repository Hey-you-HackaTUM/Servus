"""Development app with public and admin routes. Deployments use app.public and app.admin."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.errors import install_error_handlers
from app.api.router import admin_router, public_router
from app.config import settings
from app.lifespan import moderation_worker
from app.openapi import operation_id

app = FastAPI(title=settings.app_name, generate_unique_id_function=operation_id, lifespan=moderation_worker)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

install_error_handlers(app)
app.include_router(public_router)
app.include_router(admin_router)
