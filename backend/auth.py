"""Verify a Supabase access token and return the signed-in user's ID.

Needs: pip install fastapi httpx
Env:   SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY
"""
import os
from typing import Optional

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

bearer = HTTPBearer(auto_error=False)


def _supabase_config():
    url = os.getenv("SUPABASE_URL")
    publishable_key = os.getenv("SUPABASE_PUBLISHABLE_KEY") or os.getenv(
        "SUPABASE_ANON_KEY"
    )
    if not url or not publishable_key:
        raise HTTPException(
            503,
            "Auth service is not configured",
        )
    return url.rstrip("/"), publishable_key


async def get_user_id(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer),
) -> str:
    if creds is None:
        raise HTTPException(401, "Missing access token")

    supabase_url, publishable_key = _supabase_config()

    # Supabase's Auth server checks the token, whichever signing method the project uses.
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(
                f"{supabase_url}/auth/v1/user",
                headers={
                    "apikey": publishable_key,
                    "Authorization": f"Bearer {creds.credentials}",
                },
            )
    except httpx.HTTPError:
        raise HTTPException(503, "Auth service unavailable")

    if response.status_code in (401, 403):
        raise HTTPException(401, "Invalid or expired token")
    if response.status_code != 200:
        raise HTTPException(503, "Auth service unavailable")

    try:
        user_id = response.json()["id"]
    except (ValueError, KeyError, TypeError):
        raise HTTPException(503, "Auth service returned an invalid response")
    if not isinstance(user_id, str) or not user_id:
        raise HTTPException(503, "Auth service returned an invalid response")

    return user_id
