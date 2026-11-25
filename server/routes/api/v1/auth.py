from __future__ import annotations

import asyncio
import secrets
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse

from ....config import DISCORD_API_BASE, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, DISCORD_REDIRECT_URI

router = APIRouter(prefix="/auth")


@router.get("/login")
async def auth_login(request: Request) -> RedirectResponse:
    state = secrets.token_urlsafe(24)
    request.session["oauth_state"] = state
    params = {
        "client_id": DISCORD_CLIENT_ID,
        "redirect_uri": DISCORD_REDIRECT_URI,
        "response_type": "code",
        "scope": "identify guilds",
        "state": state,
        "prompt": "none",
    }
    return RedirectResponse(f"{DISCORD_API_BASE}/oauth2/authorize?{urlencode(params)}")


@router.get("/callback")
async def auth_callback(request: Request, code: str, state: str | None = None) -> RedirectResponse:
    expected_state = request.session.get("oauth_state")
    if expected_state and state != expected_state:
        raise HTTPException(status_code=400, detail="Invalid OAuth2 state parameter")

    async with httpx.AsyncClient(timeout=10.0) as client:
        token_resp = await client.post(
            f"{DISCORD_API_BASE}/oauth2/token",
            data={
                "client_id": DISCORD_CLIENT_ID,
                "client_secret": DISCORD_CLIENT_SECRET,
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": DISCORD_REDIRECT_URI,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        if token_resp.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to exchange Discord OAuth2 code")
        tokens = token_resp.json()
        access_token = tokens["access_token"]
        request.session["auth_token"] = access_token

    return RedirectResponse(f"/login/callback?code={access_token}")


@router.get("/logout")
async def auth_logout(request: Request) -> JSONResponse:
    token = request.session.get("token")
    if token:
        url = "https://discord.com/api/oauth2/token/revoke"
        data = {
            "client_id": DISCORD_CLIENT_ID,
            "client_secret": DISCORD_CLIENT_SECRET,
            "token": token
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, data=data)
            resp.raise_for_status()

    request.session.clear()
    return JSONResponse({"ok": True})

