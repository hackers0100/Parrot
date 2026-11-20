from __future__ import annotations

import asyncio
import secrets
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse, RedirectResponse

from ....utils import ipc_request
router = APIRouter(prefix="/guilds")

@router.get("/{guild_id}/config")
async def guild_config(guild_id: int) -> JSONResponse:
    return JSONResponse(await ipc_request("GET_GUILD_CONFIG", {"guild_id": str(guild_id)}))


@router.post("/{guild_id}/config/prefix")
async def guild_prefix_update(guild_id: int, request: Request) -> JSONResponse:
    prefix = (await request.json()).get("command_prefix")
    if not prefix:
        return JSONResponse(dict(
            success=False,
            message="No prefix found!"
        ))

    return JSONResponse(await ipc_request("UPDATE_GUILD_PREFIX", {"guild_id": str(guild_id), "command_prefix": prefix}))
