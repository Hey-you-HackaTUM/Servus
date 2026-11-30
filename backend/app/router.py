from fastapi import APIRouter

from app.features.challenges import routes as challenges
from app.features.coffee import routes as coffee
from app.features.compliments import routes as compliments
from app.features.memes import routes as memes
from app.features.moderation import routes as moderation
from app.features.tags import routes as tags
from app.infrastructure import health

# Every feature's routes.py has a `public` router (reachable by everyone) and/or an `admin` router
# (only part of the admin app). A new feature is included here.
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
