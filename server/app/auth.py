"""Verify Supabase access tokens (Google sign-in happens in the client via Supabase Auth)."""

import uuid
from dataclasses import dataclass
from functools import lru_cache

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import Settings, get_settings

bearer = HTTPBearer(auto_error=False)

DEV_PREFIX = "dev:"


@dataclass
class User:
    id: str
    email: str
    name: str
    avatar_url: str | None


@lru_cache
def _jwks_client(url: str) -> jwt.PyJWKClient:
    return jwt.PyJWKClient(f"{url}/auth/v1/.well-known/jwks.json")


def _decode(token: str, settings: Settings) -> dict:
    alg = jwt.get_unverified_header(token).get("alg")
    if alg == "HS256":
        if not settings.supabase_jwt_secret:
            raise jwt.InvalidTokenError("HS256 token but no SUPABASE_JWT_SECRET configured")
        key = settings.supabase_jwt_secret
    else:
        key = _jwks_client(settings.supabase_url).get_signing_key_from_jwt(token).key
    return jwt.decode(
        token,
        key,
        algorithms=["HS256", "RS256", "ES256"],
        audience="authenticated",
        issuer=f"{settings.supabase_url}/auth/v1",
    )


def _dev_user(token: str) -> User:
    name = token[len(DEV_PREFIX) :].strip()[:40]
    if not name:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Empty dev name")
    uid = str(uuid.uuid5(uuid.NAMESPACE_URL, f"perfect-villa-dev/{name.lower()}"))
    return User(id=uid, email=f"{name.lower()}@dev.local", name=name, avatar_url=None)


def current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    settings: Settings = Depends(get_settings),
) -> User:
    if creds is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing token")
    token = creds.credentials
    if settings.dev_mode and token.startswith(DEV_PREFIX):
        return _dev_user(token)
    try:
        claims = _decode(token, settings)
    except jwt.PyJWTError as e:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, f"Invalid token: {e}") from e

    email = (claims.get("email") or "").lower()
    allowed = settings.allowed_email_set
    if allowed and email not in allowed:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not in the group")

    meta = claims.get("user_metadata") or {}
    return User(
        id=claims["sub"],
        email=email,
        name=meta.get("full_name") or meta.get("name") or email.split("@")[0],
        avatar_url=meta.get("avatar_url"),
    )
