from __future__ import annotations

import os
import secrets

from dotenv import load_dotenv

load_dotenv()


DISCORD_API_BASE = "https://discord.com/api/v10"
DISCORD_CLIENT_ID = os.getenv("DISCORD_CLIENT_ID", "")
DISCORD_CLIENT_SECRET = os.getenv("DISCORD_CLIENT_SECRET", "")
WEBSERVER_URI = os.getenv("WEBSERVER_URI", "http://localhost:8000").rstrip("/")
DISCORD_REDIRECT_URI = WEBSERVER_URI + os.getenv("DISCORD_REDIRECT_PATH", "/api/v1/auth/callback")
REDIS_URI = os.getenv("REDIS_URI") or os.getenv("REDIS_URL") or ""
SESSION_SECRET = os.getenv("SESSION_SECRET", secrets.token_hex(32))

IPC_REQUEST_CHANNEL = "bot:ipc:request"
TELEMETRY_KEY = "bot:telemetry:status"

MANAGE_GUILD, ADMINISTRATOR = 0x20, 0x8
ALLOWED_OPS = {"PING", "GET_MUTUAL_GUILDS", "GET_GUILD_DETAIL"}