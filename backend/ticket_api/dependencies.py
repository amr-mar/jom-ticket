from typing import Annotated
from uuid import UUID

from fastapi import Header, HTTPException

from ticket_api.clients import get_supabase_auth_client


def current_user(authorization: Annotated[str | None, Header()] = None) -> UUID:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Sign in to continue")

    token = authorization[7:].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Sign in to continue")

    client = get_supabase_auth_client()
    try:
        user = client.auth.get_user(token).user
        if user is None:
            raise ValueError("Supabase returned no user")
        return UUID(str(user.id))
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Session expired. Please sign in again") from exc
