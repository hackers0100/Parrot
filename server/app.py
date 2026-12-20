from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from redis.asyncio import Redis
from starlette.middleware.sessions import SessionMiddleware

from .config import SESSION_SECRET, REDIS_URI

__all__ = ("app",)

BASE_DIR = Path(__file__).parent

app = FastAPI(title="Bot")
app.state.redis_client = Redis.from_url(REDIS_URI, protocol=3)

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
app.mount("/assets", StaticFiles(directory=BASE_DIR /  "frontend" / "dist" / "assets"), name="assets")
app.mount("/styles", StaticFiles(directory=BASE_DIR /  "frontend" / "dist" / "styles"), name="styles")

templates = Jinja2Templates(directory=BASE_DIR / "frontend" / "dist")
templates.env.filters["commas"] = lambda n: f"{n:,}" if isinstance(n, int) else "-"

from .routes import router  # noqa: E402


@app.exception_handler(404)
async def root(request: Request, exc) -> HTMLResponse:
    return templates.TemplateResponse(request, "index.html")

app.include_router(router)
app.add_middleware(
    SessionMiddleware,
    secret_key=SESSION_SECRET,
    max_age=86400 * 7,
    https_only=False
)