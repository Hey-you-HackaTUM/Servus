from fastapi import APIRouter

from app.api.routes import health, tags

# Two groups, so they can run as separate apps later:
# public_router is what phones on the internet may call; admin_router is the quest desk
# and must only be reachable from a private network (or behind a login) once deployed.
public_router = APIRouter(prefix="/api")
public_router.include_router(health.router)
public_router.include_router(tags.public)

admin_router = APIRouter(prefix="/api")
admin_router.include_router(tags.admin)

api_router = APIRouter()
api_router.include_router(public_router)
api_router.include_router(admin_router)
