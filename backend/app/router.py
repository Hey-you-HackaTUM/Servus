from fastapi import APIRouter

from app.features.challenges.routes import challenge_routes
from app.features.coffee.routes import coffee_routes
from app.features.compliments.routes import compliment_routes
from app.features.memes.routes import meme_routes
from app.features.moderation.routes import moderation_routes
from app.features.tags.routes import tag_routes
from app.infrastructure import health

# Every feature's routes module has a `public` router (reachable by everyone) and/or an `admin` router
# (only part of the admin app). A new feature is included here.
# The order is the order of the API description, which the generated frontend client follows.
public_router = APIRouter(prefix="/api")
public_router.include_router(health.router)
public_router.include_router(challenge_routes.public)
public_router.include_router(meme_routes.public)
public_router.include_router(compliment_routes.public)
public_router.include_router(coffee_routes.public)
public_router.include_router(tag_routes.public)

admin_router = APIRouter(prefix="/api")
admin_router.include_router(challenge_routes.admin)
admin_router.include_router(meme_routes.admin)
admin_router.include_router(compliment_routes.admin)
admin_router.include_router(moderation_routes.admin)
admin_router.include_router(coffee_routes.admin)
admin_router.include_router(tag_routes.admin)
