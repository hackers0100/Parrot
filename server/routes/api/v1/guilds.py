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
    res, roles_res, channels_res = await asyncio.gather(
        ipc_request("GET_GUILD_CONFIG", {"guild_id": str(guild_id)}),
        ipc_request("GET_GUILD_ROLES", {"guild_id": str(guild_id)}),
        ipc_request("GET_GUILD_CHANNELS", {"guild_id": str(guild_id)}),
    )
    if "data" in res:
        res["data"]['roles'] = roles_res.get("data", {}).get("roles",[])
        res["data"]['channels'] = channels_res.get("data", {}).get("channels",[])
    return JSONResponse(res)


@router.post("/{guild_id}/config/prefix")
async def guild_prefix_update(guild_id: int, request: Request) -> JSONResponse:
    prefix = (await request.json()).get("command_prefix")
    if not prefix:
        return JSONResponse(dict(
            success=False,
            message="No prefix found!"
        ))

    return JSONResponse(await ipc_request("UPDATE_GUILD_PREFIX", {"guild_id": str(guild_id), "command_prefix": prefix}))


@router.post("/{guild_id}/config/moderation")
async def guild_moderation_update(guild_id: int, request: Request) -> JSONResponse:
    data = (await request.json()).get("data")
    if not data:
        return JSONResponse(dict(
            success=False,
            message="No data found!"
        ))

    return JSONResponse(await ipc_request("UPDATE_GUILD_MOD", {"guild_id": str(guild_id), "data": data}))

@router.post("/{guild_id}/config/welcomer")
async def guild_welcomer_update(guild_id: int, request: Request) -> JSONResponse:
    data = (await request.json()).get("data")
    if not data:
        return JSONResponse(dict(
            success=False,
            message="No data found!"
        ))

    return JSONResponse(await ipc_request("UPDATE_GUILD_WELCOMER", {"guild_id": str(guild_id), "data": data}))
