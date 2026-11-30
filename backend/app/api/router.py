from fastapi import APIRouter

from app.api.routes import challenges, coffee, compliments, health, memes, moderation, tags

# Each route module has a `public` router (reachable by everyone) and/or an `admin` router
# (only part of the admin app). Add new modules in app/api/routes/ and include them here.
# The order is the order of the API description, which the generated frontend client follows.
public_router = APIRouter(prefix="/api")
public_router.include_router(health.router)
public_router.include_router(challenges.public)
public_router.include_router(memes.public)
public_router.include_router(compliments.public)
public_router.include_router(coffee.public)
public_router.include_router(tags.public)

admin_router = APIRouter(prefix="/api")
admin_router.include_router(challenges.admin)
admin_router.include_router(memes.admin)
admin_router.include_router(compliments.admin)
admin_router.include_router(moderation.admin)
admin_router.include_router(coffee.admin)
admin_router.include_router(tags.admin)
