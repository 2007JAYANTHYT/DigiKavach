"""Authentication service: register, login, refresh, Supabase OAuth exchange."""

from __future__ import annotations

import asyncio
import hmac
import secrets
import uuid
from datetime import datetime, timezone
from typing import Optional

import httpx
from jose import JWTError
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    DUMMY_PASSWORD_HASH,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    hash_token_id,
    password_needs_rehash,
    verify_password,
)
from app.core.url_guard import validate_safe_https_url
from app.models.progress import CyberSafetyScore, LearningStreak
from app.models.rewards import RewardTransaction
from app.models.session import UserSession
from app.models.user import Role, User, UserProfile
from app.schemas.auth import LoginRequest, RegisterRequest, SupabaseExchangeRequest, TokenResponse, UserResponse


def _sanitize_avatar_url(raw_url: object) -> Optional[str]:
    """Allow only safe external HTTPS URLs for OAuth avatar fields."""
    if not raw_url:
        return None
    try:
        safe = validate_safe_https_url(str(raw_url).strip())
        return safe[:500]
    except ValueError:
        return None


async def _issue_session_tokens(db: AsyncSession, user: User) -> tuple[str, str]:
    """Create a stateful refresh session row and return `(access_token, refresh_token)`."""
    sid = str(uuid.uuid4())
    refresh, token_jti, expire = create_refresh_token(user.id, session_id=sid)
    db.add(
        UserSession(
            id=sid,
            user_id=user.id,
            token_hash=hash_token_id(token_jti),
            expires_at=expire,
        )
    )
    await db.commit()
    access = create_access_token(user.id, user.role_name, session_id=sid)
    return access, refresh


def _serialize_user_response(
    user: User,
    avatar_url: Optional[str],
    overall_score: Optional[float],
) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.full_name,
        full_name=user.full_name,
        role=user.role_name,
        language=user.preferred_language,
        preferred_language=user.preferred_language,
        avatar_url=avatar_url,
        cyber_score=overall_score if overall_score is not None else 0.0,
        is_active=user.is_active,
        created_at=user.created_at,
    )


async def build_user_response(db: AsyncSession, user: User) -> UserResponse:
    """Serialize a User ORM object with profile avatar and cyber safety score in a single query."""
    row = (
        await db.execute(
            select(UserProfile.avatar_url, CyberSafetyScore.overall_score)
            .select_from(User)
            .outerjoin(UserProfile, UserProfile.user_id == User.id)
            .outerjoin(CyberSafetyScore, CyberSafetyScore.user_id == User.id)
            .where(User.id == user.id)
            .limit(1)
        )
    ).first()
    avatar_url = row[0] if row else None
    overall_score = row[1] if row else 0.0
    return _serialize_user_response(user, avatar_url, overall_score)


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

    hashed_pw = await asyncio.to_thread(hash_password, req.password)
    user = User(
        email=normalized_email,
        hashed_password=hashed_pw,
        full_name=req.name.strip(),
        role_name=req.user_type,
        preferred_language=req.language,
    )
    db.add(user)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        raise ValueError("Email already registered")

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
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise ValueError("Email already registered")
    await db.refresh(user)

    access, refresh = await _issue_session_tokens(db, user)
    user_resp = _serialize_user_response(user, None, 0.0)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)


async def authenticate_user(db: AsyncSession, req: LoginRequest) -> TokenResponse:
    """Validate credentials with timing-safe verification and issue stateful session tokens."""
    normalized_email = req.email.strip().lower()
    row = (
        await db.execute(
            select(User, UserProfile.avatar_url, CyberSafetyScore.overall_score)
            .outerjoin(UserProfile, UserProfile.user_id == User.id)
            .outerjoin(CyberSafetyScore, CyberSafetyScore.user_id == User.id)
            .where(User.email == normalized_email)
            .limit(1)
        )
    ).first()
    if not row:
        await asyncio.to_thread(verify_password, req.password, DUMMY_PASSWORD_HASH)
        raise ValueError("Invalid email or password")

    user, avatar_url, overall_score = row
    is_valid = await asyncio.to_thread(verify_password, req.password, user.hashed_password)
    if not is_valid:
        raise ValueError("Invalid email or password")
    if not user.is_active:
        raise ValueError("Account is disabled")

    if password_needs_rehash(user.hashed_password):
        user.hashed_password = await asyncio.to_thread(hash_password, req.password)

    access, refresh = await _issue_session_tokens(db, user)
    user_resp = _serialize_user_response(user, avatar_url, overall_score)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)


async def authenticate_supabase_user(db: AsyncSession, req: SupabaseExchangeRequest) -> TokenResponse:
    """Verify a Supabase access token against Supabase Auth API and issue DigiKavach tokens."""
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise ValueError("Supabase authentication is not configured on the server")

    try:
        base_supabase_url = validate_safe_https_url(settings.SUPABASE_URL)
    except ValueError:
        raise ValueError("Invalid Supabase endpoint configuration")

    auth_url = f"{base_supabase_url.rstrip('/')}/auth/v1/user"
    headers = {
        "Authorization": f"Bearer {req.supabase_access_token}",
        "apikey": settings.SUPABASE_ANON_KEY,
    }
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=False) as client:
            resp = await client.get(auth_url, headers=headers)
    except Exception as exc:
        raise ValueError(f"Failed to verify Supabase session: {type(exc).__name__}")

    if resp.status_code != 200:
        raise ValueError("Invalid or expired Supabase session token")

    data = resp.json()
    raw_email = data.get("email")
    metadata = data.get("user_metadata") or {}
    confirmed_at = data.get("email_confirmed_at") or data.get("confirmed_at")
    email_verified_flag = metadata.get("email_verified")
    if not raw_email or email_verified_flag is False or (not confirmed_at and email_verified_flag is not True):
        raise ValueError("Supabase account must provide a verified email address")

    email = str(raw_email).strip().lower()
    full_name = str(
        metadata.get("full_name") or metadata.get("name") or email.split("@")[0]
    ).strip()[:255]
    safe_avatar_url = _sanitize_avatar_url(metadata.get("avatar_url") or metadata.get("picture"))

    existing_row = (
        await db.execute(
            select(User, UserProfile, CyberSafetyScore.overall_score)
            .outerjoin(UserProfile, UserProfile.user_id == User.id)
            .outerjoin(CyberSafetyScore, CyberSafetyScore.user_id == User.id)
            .where(User.email == email)
            .limit(1)
        )
    ).first()
    if existing_row:
        existing, prof, overall_score = existing_row
        if existing.role_name == "admin":
            raise ValueError("Privileged accounts must sign in with password credentials")
        if not existing.is_active:
            raise ValueError("Account is disabled")
        if safe_avatar_url and prof and not prof.avatar_url:
            prof.avatar_url = safe_avatar_url
        avatar_out = prof.avatar_url if prof else safe_avatar_url
        user = existing
        score_out = overall_score
    else:
        await _ensure_role_exists(db, req.user_type)
        random_pw_hash = await asyncio.to_thread(hash_password, secrets.token_urlsafe(32))
        user = User(
            email=email,
            hashed_password=random_pw_hash,
            full_name=full_name,
            role_name=req.user_type,
            preferred_language=req.language,
        )
        db.add(user)
        await db.flush()
        db.add(UserProfile(user_id=user.id, avatar_url=safe_avatar_url))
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
        avatar_out = safe_avatar_url
        score_out = 0.0

    access, refresh = await _issue_session_tokens(db, user)
    user_resp = _serialize_user_response(user, avatar_out, score_out)
    return TokenResponse(access_token=access, refresh_token=refresh, user=user_resp)


async def refresh_tokens(db: AsyncSession, refresh_token: str) -> TokenResponse:
    """Issue a new access + rotated refresh pair from a valid stateful refresh session."""
    try:
        payload = decode_token(refresh_token)
    except JWTError:
        raise ValueError("Invalid or expired refresh token")

    if payload.get("type") != "refresh":
        raise ValueError("Invalid token type")

    user_id = payload.get("sub")
    sid = payload.get("sid")
    jti = payload.get("jti")
    if not user_id or not sid or not jti:
        raise ValueError("Invalid refresh session")

    user_row = (
        await db.execute(
            select(User, UserProfile.avatar_url, CyberSafetyScore.overall_score)
            .outerjoin(UserProfile, UserProfile.user_id == User.id)
            .outerjoin(CyberSafetyScore, CyberSafetyScore.user_id == User.id)
            .where(User.id == user_id)
            .limit(1)
        )
    ).first()
    if not user_row:
        raise ValueError("User not found or inactive")
    user, avatar_url, overall_score = user_row
    if not user.is_active:
        raise ValueError("User not found or inactive")

    sess = (
        await db.execute(
            select(UserSession).where(
                UserSession.id == sid,
                UserSession.user_id == user.id,
            )
        )
    ).scalar_one_or_none()
    now = datetime.now(timezone.utc)
    if sess is None or sess.is_revoked:
        raise ValueError("Refresh session revoked or not found")

    exp = sess.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp <= now:
        sess.is_revoked = True
        sess.revoked_at = now
        await db.commit()
        raise ValueError("Refresh session expired")

    if not hmac.compare_digest(sess.token_hash, hash_token_id(jti)):
        # Refresh token reuse detected — revoke the session immediately to limit theft
        sess.is_revoked = True
        sess.revoked_at = now
        await db.commit()
        raise ValueError("Refresh token reuse detected; session revoked")

    new_refresh, new_jti, new_expire = create_refresh_token(user.id, session_id=sess.id)
    sess.token_hash = hash_token_id(new_jti)
    sess.expires_at = new_expire
    await db.commit()

    access = create_access_token(user.id, user.role_name, session_id=sess.id)
    user_resp = _serialize_user_response(user, avatar_url, overall_score)
    return TokenResponse(access_token=access, refresh_token=new_refresh, user=user_resp)


async def revoke_session(db: AsyncSession, user_id: str, session_id: Optional[str]) -> bool:
    """Revoke a specific persistent session row on logout."""
    if not session_id:
        return False
    sess = (
        await db.execute(
            select(UserSession).where(
                UserSession.id == session_id,
                UserSession.user_id == user_id,
            )
        )
    ).scalar_one_or_none()
    if not sess:
        return False
    if not sess.is_revoked:
        sess.is_revoked = True
        sess.revoked_at = datetime.now(timezone.utc)
        await db.commit()
    return True


async def revoke_all_user_sessions(db: AsyncSession, user_id: str) -> None:
    """Revoke every active session for a user (e.g. account deactivation)."""
    now = datetime.now(timezone.utc)
    await db.execute(
        update(UserSession)
        .where(UserSession.user_id == user_id, UserSession.is_revoked.is_(False))
        .values(is_revoked=True, revoked_at=now)
    )
    await db.commit()
