"""JWT token creation/verification, SHA-256 token hashing, and Argon2id password hashing."""

from __future__ import annotations

import hashlib
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from jose import JWTError, jwt

from app.core.config import settings

# OWASP-2024 compliant Argon2id profile balanced for fast serverless auth (~19 MiB, t=2, p=1)
ph = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1)

# Static precomputed Argon2id hash for constant-time dummy checks (avoids cold-boot hashing cost)
DUMMY_PASSWORD_HASH: str = (
    "$argon2id$v=19$m=19456,t=2,p=1$IxjibwQSvKlgwwudK9hC3w$aDl+raQXwhe9993uSAkNyd7lfR6YtKTSgCHb2nDYY7U"
)


# ---------------------------------------------------------------------------
# Password hashing (Argon2id)
# ---------------------------------------------------------------------------

def hash_password(password: str) -> str:
    """Return an Argon2id hash of *password*."""
    return ph.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    """Return ``True`` if *plain* matches the Argon2id *hashed* value."""
    if not plain or not hashed:
        return False
    try:
        return ph.verify(hashed, plain)
    except (VerifyMismatchError, VerificationError, InvalidHashError, ValueError, TypeError):
        return False


def password_needs_rehash(hashed: str) -> bool:
    """Return ``True`` only for non-Argon2id or weaker legacy hashes (avoids login spikes on stronger hashes)."""
    if not hashed or not hashed.startswith("$argon2id$"):
        return True
    return False


def hash_token_id(jti: str) -> str:
    """Return a SHA-256 hex digest of a JWT *jti* for persistent session verification."""
    return hashlib.sha256(jti.encode("utf-8")).hexdigest()


# ---------------------------------------------------------------------------
# JWT helpers
# ---------------------------------------------------------------------------

def create_access_token(
    subject: str,
    role: str,
    session_id: Optional[str] = None,
) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload: dict = {
        "sub": subject,
        "role": role,
        "type": "access",
        "exp": expire,
        "jti": str(uuid.uuid4()),
    }
    if session_id:
        payload["sid"] = session_id
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(
    subject: str,
    session_id: Optional[str] = None,
    jti: Optional[str] = None,
) -> tuple[str, str, datetime]:
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    token_jti = jti or str(uuid.uuid4())
    payload: dict = {
        "sub": subject,
        "type": "refresh",
        "exp": expire,
        "jti": token_jti,
    }
    if session_id:
        payload["sid"] = session_id
    encoded = jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded, token_jti, expire


def decode_token(token: str) -> dict:
    """Decode and return the JWT payload. Raises ``JWTError`` on failure."""
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
