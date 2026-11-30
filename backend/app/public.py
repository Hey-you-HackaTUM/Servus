"""Public app. Everything defined here is reachable by anyone on the internet."""

from fastapi import FastAPI
from fastapi.responses import RedirectResponse

from app.infrastructure.body_limit import BodyLimit
from app.infrastructure.error_handlers import install_error_handlers
from app.infrastructure.web import serve_frontend
from app.lifespan import moderation_worker
from app.router import public_router

# Addresses of earlier versions, still on printed or shared links
MOVED = {
    "/": "/screen",
    "/wall": "/screen",
    "/c/meme": "/meme",
    "/c/coffee": "/coffee",
    "/c/compliments": "/compliment",
}

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None, lifespan=moderation_worker)
app.add_middleware(BodyLimit)
install_error_handlers(app)
app.include_router(public_router)

for old, new in MOVED.items():
    app.add_api_route(
        old,
        lambda new=new: RedirectResponse(new, 307),
        methods=["GET", "HEAD"],
        include_in_schema=False,
    )

serve_frontend(
    app,
    pages={"/screen": "index.html"},
    static_dirs=["assets", "memes"],
    sticker_page="index.html",  # /meme, /coffee, /compliment and other sticker codes
)
