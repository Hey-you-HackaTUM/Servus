"""Public app. Everything defined here is reachable by anyone on the internet."""

from fastapi import FastAPI

from app.api.router import public_router
from app.web import serve_frontend

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(public_router)
serve_frontend(
    app,
    pages=dict.fromkeys(
        ["/", "/wall", "/screen", "/c/meme", "/c/coffee", "/c/compliments"], "index.html"
    ),
    static_dirs=["assets", "memes"],
    sticker_page="index.html",  # /meme, /coffee, /compliment and other sticker codes
)
