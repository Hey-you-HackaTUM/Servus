from fastapi import APIRouter

from app.api.routes import challenges, health, moderation, tags

# Add new route modules in app/api/routes/ and include them here.
# public_router is reachable by everyone, admin_router only through the admin app.
public_router = APIRouter(prefix="/api")
public_router.include_router(health.router)
public_router.include_router(challenges.router)
public_router.include_router(tags.public)

admin_router = APIRouter(prefix="/api")
admin_router.include_router(moderation.router)
admin_router.include_router(tags.admin)
