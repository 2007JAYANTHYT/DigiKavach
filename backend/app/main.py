"""FastAPI application entrypoint for DigiKavach Android-first cloud backend."""

from __future__ import annotations

import asyncio
import html
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.url_guard import validate_safe_https_url
from app.database.seed import seed_database
from app.database.session import async_session_factory, engine, init_db, is_sqlite
from app.middleware.rate_limit import RateLimitAndSecurityMiddleware

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger(__name__)

_startup_lock = asyncio.Lock()
_startup_completed = False


async def _already_bootstrapped() -> bool:
    """Return True if core tables (including user_sessions) and baseline seed already exist."""
    try:
        async with async_session_factory() as session:
            row = (
                await session.execute(
                    text(
                        "SELECT "
                        "(SELECT COUNT(*) FROM scam_categories), "
                        "(SELECT COUNT(*) FROM reward_items), "
                        "(SELECT COUNT(*) FROM user_sessions)"
                    )
                )
            ).one()
            return int(row[0] or 0) >= 20 and int(row[1] or 0) >= 6
    except SQLAlchemyError:
        return False


async def ensure_initialized() -> None:
    """Run idempotent schema creation and seed once per worker with Postgres lock safety."""
    global _startup_completed
    if _startup_completed:
        return
    async with _startup_lock:
        if _startup_completed:
            return
        if await _already_bootstrapped():
            _startup_completed = True
            return

        if not is_sqlite:
            async with engine.begin() as lock_conn:
                await lock_conn.execute(text("SELECT pg_advisory_xact_lock(884210)"))
                if not await _already_bootstrapped():
                    try:
                        await init_db()
                    except IntegrityError:
                        pass
                    async with async_session_factory() as session:
                        try:
                            await seed_database(session)
                        except IntegrityError:
                            await session.rollback()
        else:
            await init_db()
            async with async_session_factory() as session:
                try:
                    await seed_database(session)
                except IntegrityError:
                    await session.rollback()

        _startup_completed = True


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize database schema and idempotent baseline seed on startup."""
    await ensure_initialized()
    logger.info("DigiKavach API started successfully.")
    yield


_show_docs = (not settings.is_production) or settings.ENABLE_API_DOCS
app = FastAPI(
    title="DigiKavach API",
    description="AI-Powered Cyber Safety and Digital Fraud Awareness Platform (Android Backend)",
    version="1.0.0",
    docs_url="/docs" if _show_docs else None,
    redoc_url="/redoc" if _show_docs else None,
    openapi_url="/openapi.json" if _show_docs else None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.add_middleware(RateLimitAndSecurityMiddleware)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled exception: %s", type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred."},
    )


def _safe_apk_download_url() -> str:
    raw = settings.APK_DOWNLOAD_URL.strip()
    if not raw:
        return ""
    try:
        return validate_safe_https_url(raw)
    except ValueError:
        return ""


def _render_android_portal_html() -> str:
    apk_url = _safe_apk_download_url()
    cta = (
        f'<a class="btn" href="{html.escape(apk_url, quote=True)}" rel="noopener noreferrer">Download DigiKavach Android APK</a>'
        if apk_url
        else '<div class="pill">Android APK Backend Active — Open DigiKavach App on Android</div>'
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>DigiKavach — Android Cyber Safety App</title>
  <style>
    body{{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#050a18;color:#f1f5f9;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}}
    .card{{max-width:460px;width:100%;background:#0c162d;border:1px solid #1e2e52;border-radius:20px;padding:28px;box-shadow:0 24px 56px rgba(0,0,0,.55)}}
    .badge{{display:inline-block;background:#16244f;color:#38bdf8;font-size:12px;font-weight:700;padding:6px 12px;border-radius:999px;letter-spacing:.04em;text-transform:uppercase}}
    h1{{margin:14px 0 8px;font-size:28px;color:#fff}}
    p{{margin:0 0 18px;line-height:1.55;color:#cbd5e1;font-size:15px}}
    .btn{{display:block;text-align:center;background:linear-gradient(135deg,#4338ca,#0284c7);color:#fff;text-decoration:none;font-weight:700;padding:14px 18px;border-radius:12px;margin:14px 0}}
    .pill{{background:#111d42;border:1px solid #2b4280;color:#7dd3fc;padding:12px 14px;border-radius:12px;font-size:14px;font-weight:600;text-align:center}}
    .meta{{margin-top:18px;font-size:13px;color:#94a3b8;border-top:1px solid #1e2e52;padding-top:14px}}
    a.link{{color:#38bdf8}}
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">Android App Cloud Backend</span>
    <h1>DigiKavach</h1>
    <p>Learn. Identify. Prevent. Protect. This cloud server powers the DigiKavach Android application with AI scam detection, Scam Lab simulations, multilingual Academy modules, and Kavach Coin rewards.</p>
    {cta}
    <div class="meta">API Health: <a class="link" href="/api/v1/health">/api/v1/health</a> &bull; Android Package: <code>in.digikavach.app</code></div>
  </main>
</body>
</html>"""


@app.get("/", include_in_schema=False)
async def root_status(request: Request):
    """Serve mobile Android APK install portal to browsers or status JSON to API clients."""
    accept = request.headers.get("accept", "")
    if "text/html" in accept.lower():
        return HTMLResponse(
            content=_render_android_portal_html(),
            status_code=200,
            headers={
                "Content-Security-Policy": (
                    "default-src 'none'; style-src 'unsafe-inline'; "
                    "base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
                )
            },
        )
    return {
        "service": "digikavach-android-backend",
        "status": "online",
        "health": "/api/v1/health",
        "apk_download_url": _safe_apk_download_url() or None,
    }


app.include_router(api_router)
