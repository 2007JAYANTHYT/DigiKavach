"""Authentication service: register, login, refresh, Supabase OAuth exchange."""

from __future__ import annotations

import secrets

import httpx
from jose import JWTError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.progress import CyberSafetyScore, LearningStreak
from app.models.rewards import RewardTransaction
from app.models.user import Role, User, UserProfile
from app.schemas.auth import LoginRequest, RegisterRequest, SupabaseExchangeRequest, TokenResponse, UserResponse


async def build_user_response(db: AsyncSession, user: User) -> UserResponse:
    """Serialize a User ORM object with profile avatar and cyber safety score."""
    profile_res = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = profile_res.scalar_one_or_none()

    score_res = await db.execute(select(CyberSafetyScore).where(CyberSafetyScore.user_id == user.id))
    score = score_res.scalar_one_or_none()

    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.full_name,
        full_name=user.full_name,
        role=user.role_name,
        language=user.preferred_language,
        preferred_language=user.preferred_language,
        avatar_url=profile.avatar_url if profile else None,
        cyber_score=score.overall_score if score else 0.0,
        is_active=user.is_active,
        created_at=user.created_at,
    )


async def _ensure_role_exists(db: AsyncSession, role_name: str) -> None:
    role_res = await db.execute(select(Role).where(Role.name == role_name))
    if role_res.scalar_one_or_none() is None:
        db.add(Role(name=role_name, description=f"Default {role_name} role"))
        await db.flush()


async def register_user(db: AsyncSession, req: RegisterRequest) -> TokenResponse:
    """Create a new user (never admin), initialize profile/score/streak/welcome coins."""
    normalized_email = req.email.strip().lower()
    result = await db.execute(select(User).where(User.email == normalized_email))
    if result.scalar_one_or_none():
        raise ValueError("Email already registered")

    await _ensure_role_exists(db, req.user_type)

    user = User(
        email=normalized_email,
        hashed_password=hash_password(req.password),
        full_name=req.name.strip(),
        role_name=req.user_type,
        preferred_language=req.language,
    )
    db.add(user)
    await db.flush()

    db.add(UserProfile(user_id=user.id))
    db.add(CyberSafetyScore(user_id=user.id))
    db.add(LearningStreak(user_id=user.id))
    db.add(
        RewardTransaction(
            user_id=user.id,
            amount=25,
            reason="Welcome to DigiKavach Bonus",
            source_type="welcome",
        )
    )
    await db.commit()
    await db.refresh(user)

    access = create_access_token(user.id, user.role_name)
    refresh = create_refresh_token(user.id)
    user_resp = await build_user_response(db, user)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)


async def authenticate_user(db: AsyncSession, req: LoginRequest) -> TokenResponse:
    """Validate credentials and return tokens + user summary."""
    normalized_email = req.email.strip().lower()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(req.password, user.hashed_password):
        raise ValueError("Invalid email or password")
    if not user.is_active:
        raise ValueError("Account is disabled")

    access = create_access_token(user.id, user.role_name)
    refresh = create_refresh_token(user.id)
    user_resp = await build_user_response(db, user)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)


async def authenticate_supabase_user(db: AsyncSession, req: SupabaseExchangeRequest) -> TokenResponse:
    """Verify a Supabase access token against Supabase Auth API and issue DigiKavach tokens."""
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise ValueError("Supabase authentication is not configured on the server")

    auth_url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user"
    headers = {
        "Authorization": f"Bearer {req.supabase_access_token}",
        "apikey": settings.SUPABASE_ANON_KEY,
    }
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(auth_url, headers=headers)
    except Exception as exc:
        raise ValueError(f"Failed to verify Supabase session: {type(exc).__name__}")

    if resp.status_code != 200:
        raise ValueError("Invalid or expired Supabase session token")

    data = resp.json()
    raw_email = data.get("email")
    if not raw_email:
        raise ValueError("Supabase account must provide a verified email address")

    email = str(raw_email).strip().lower()
    metadata = data.get("user_metadata") or {}
    full_name = str(
        metadata.get("full_name") or metadata.get("name") or email.split("@")[0]
    ).strip()[:255]
    avatar_url = metadata.get("avatar_url") or metadata.get("picture")

    existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if existing:
        if not existing.is_active:
            raise ValueError("Account is disabled")
        if avatar_url:
            prof = (
                await db.execute(select(UserProfile).where(UserProfile.user_id == existing.id))
            ).scalar_one_or_none()
            if prof and not prof.avatar_url:
                prof.avatar_url = str(avatar_url)[:500]
                await db.commit()
        user = existing
    else:
        await _ensure_role_exists(db, req.user_type)
        user = User(
            email=email,
            hashed_password=hash_password(secrets.token_urlsafe(32)),
            full_name=full_name,
            role_name=req.user_type,
            preferred_language=req.language,
        )
        db.add(user)
        await db.flush()
        db.add(UserProfile(user_id=user.id, avatar_url=str(avatar_url)[:500] if avatar_url else None))
        db.add(CyberSafetyScore(user_id=user.id))
        db.add(LearningStreak(user_id=user.id))
        db.add(
            RewardTransaction(
                user_id=user.id,
                amount=25,
                reason="Welcome to DigiKavach Bonus",
                source_type="welcome",
            )
        )
        await db.commit()
        await db.refresh(user)

    access = create_access_token(user.id, user.role_name)
    refresh = create_refresh_token(user.id)
    user_resp = await build_user_response(db, user)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)


async def refresh_tokens(db: AsyncSession, refresh_token: str) -> TokenResponse:
    """Issue a new access + refresh pair from a valid refresh token."""
    try:
        payload = decode_token(refresh_token)
    except JWTError:
        raise ValueError("Invalid or expired refresh token")

    if payload.get("type") != "refresh":
        raise ValueError("Invalid token type")

    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user or not user.is_active:
        raise ValueError("User not found or inactive")

    access = create_access_token(user.id, user.role_name)
    refresh = create_refresh_token(user.id)
    user_resp = await build_user_response(db, user)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)
