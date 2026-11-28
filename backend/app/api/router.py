from fastapi import APIRouter

from app.api.routes import health

# Add new route modules in app/api/routes/ and include them here.
api_router = APIRouter(prefix="/api")
api_router.include_router(health.router)
