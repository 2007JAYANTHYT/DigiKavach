"""Security middleware: sliding-window rate limiting and OWASP HTTP headers."""

from __future__ import annotations

import time
from collections import defaultdict, deque
from typing import Deque, Dict, Tuple

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware


class RateLimiter:
    """In-memory sliding-window rate limiter keyed by (client_ip, bucket)."""

    def __init__(self) -> None:
        self._hits: Dict[Tuple[str, str], Deque[float]] = defaultdict(deque)
        self.enabled: bool = True

    def clear(self) -> None:
        self._hits.clear()

    def is_allowed(self, client_ip: str, bucket: str, limit: int, window_seconds: int = 60) -> Tuple[bool, int]:
        if not self.enabled:
            return True, limit
        now = time.monotonic()
        cutoff = now - window_seconds
        q = self._hits[(client_ip, bucket)]
        while q and q[0] <= cutoff:
            q.popleft()
        if len(q) >= limit:
            return False, 0
        q.append(now)
        return True, limit - len(q)


rate_limiter = RateLimiter()

ENDPOINT_LIMITS: dict[str, tuple[str, int]] = {
    "/api/v1/auth/login": ("auth_login", 10),
    "/api/v1/auth/register": ("auth_register", 10),
    "/api/v1/auth/supabase": ("auth_supabase", 10),
    "/api/v1/auth/refresh": ("auth_refresh", 30),
    "/api/v1/analyzer/analyze": ("analyzer", 15),
    "/api/v1/analyzer/chat": ("analyzer_chat", 20),
    "/api/v1/analyzer/check-link": ("analyzer_link", 25),
}

_SENSITIVE_NO_STORE_PREFIXES = (
    "/api/v1/auth",
    "/api/v1/users",
    "/api/v1/rewards",
    "/api/v1/admin",
    "/api/v1/analyzer",
)
_MAX_BODY_BYTES = 262_144


def _client_ip(request: Request) -> str:
    """Resolve client IP cleanly behind Vercel / reverse proxies."""
    vercel_ip = request.headers.get("x-vercel-forwarded-for") or request.headers.get("x-real-ip")
    if vercel_ip:
        return vercel_ip.split(",")[0].strip()
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


class RateLimitAndSecurityMiddleware(BaseHTTPMiddleware):
    """Apply rate limits, payload size bounds, and OWASP security headers on every response."""

    async def dispatch(self, request: Request, call_next) -> Response:
        content_len_hdr = request.headers.get("content-length")
        if content_len_hdr:
            try:
                if int(content_len_hdr) > _MAX_BODY_BYTES:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": "Request payload too large."},
                    )
            except ValueError:
                return JSONResponse(
                    status_code=400,
                    content={"detail": "Invalid Content-Length header."},
                )

        client_ip = _client_ip(request)
        path = request.url.path

        if path in ENDPOINT_LIMITS and request.method == "POST":
            bucket, limit = ENDPOINT_LIMITS[path]
        else:
            bucket, limit = ("default", 120)

        allowed, remaining = rate_limiter.is_allowed(client_ip, bucket, limit)
        if not allowed:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please wait a minute and try again."},
                headers={"Retry-After": "60"},
            )

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "0"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=(), payment=()"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Cross-Origin-Resource-Policy"] = "cross-origin"
        if "Content-Security-Policy" not in response.headers:
            response.headers["Content-Security-Policy"] = (
                "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
            )
        if request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        if any(path.startswith(prefix) for prefix in _SENSITIVE_NO_STORE_PREFIXES):
            response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
            response.headers["Pragma"] = "no-cache"
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response
