"""Async SQLAlchemy engine and session factory."""

from __future__ import annotations

from typing import Any, Dict, Tuple
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import settings
from app.database.base import Base

_CLOUD_SSL_MODES = {"require", "verify-ca", "verify-full", "prefer"}


def prepare_database_connection(raw_url: str) -> Tuple[str, Dict[str, Any]]:
    """Normalize SQLite/PostgreSQL URLs and extract asyncpg-compatible connect_args."""
    url = (raw_url or "").strip()
    if url.startswith("sqlite"):
        return url, {"check_same_thread": False}

    for prefix in ("postgres://", "postgresql://", "postgresql+psycopg2://", "postgresql+psycopg://"):
        if url.startswith(prefix):
            url = "postgresql+asyncpg://" + url[len(prefix):]
            break

    parts = urlsplit(url)
    host = (parts.hostname or "").lower()
    query_items = parse_qsl(parts.query, keep_blank_values=True)

    ssl_enabled = False
    ssl_explicitly_disabled = False
    kept_query = []
    for key, value in query_items:
        k_lower = key.lower()
        v_lower = value.lower()
        if k_lower == "sslmode":
            if v_lower in _CLOUD_SSL_MODES:
                ssl_enabled = True
            elif v_lower in {"disable", "allow"}:
                ssl_explicitly_disabled = True
            continue
        if k_lower == "ssl":
            if v_lower in {"true", "1", "require"}:
                ssl_enabled = True
            elif v_lower in {"false", "0", "disable"}:
                ssl_explicitly_disabled = True
            continue
        if k_lower == "channel_binding":
            continue
        kept_query.append((key, value))

    if not ssl_explicitly_disabled and (
        host.endswith(".neon.tech") or host.endswith(".supabase.co") or host.endswith(".supabase.com")
    ):
        ssl_enabled = True

    clean_url = urlunsplit(
        (parts.scheme, parts.netloc, parts.path, urlencode(kept_query), parts.fragment)
    )
    connect_args: Dict[str, Any] = {}
    if ssl_enabled:
        connect_args["ssl"] = True
    if "-pooler." in host:
        connect_args["statement_cache_size"] = 0
    return clean_url, connect_args


DATABASE_URL_NORMALIZED, CONNECT_ARGS = prepare_database_connection(settings.DATABASE_URL)
is_sqlite = DATABASE_URL_NORMALIZED.startswith("sqlite")

engine_kwargs: Dict[str, Any] = {
    "echo": False,
    "future": True,
    "connect_args": CONNECT_ARGS,
}
if not is_sqlite:
    engine_kwargs.update(
        {
            "pool_pre_ping": True,
            "pool_recycle": 300,
            "pool_size": 5,
            "max_overflow": 5,
        }
    )

engine = create_async_engine(DATABASE_URL_NORMALIZED, **engine_kwargs)

if is_sqlite:
    @event.listens_for(engine.sync_engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record) -> None:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


async def init_db() -> None:
    """Create all database tables (used for dev bootstrap and tests)."""
    import app.models  # noqa: F401 - ensure all models are registered on Base.metadata

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
