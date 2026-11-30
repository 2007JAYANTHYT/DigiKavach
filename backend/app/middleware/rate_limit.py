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
    "/api/v1/analyzer/analyze": ("analyzer", 15),
}


class RateLimitAndSecurityMiddleware(BaseHTTPMiddleware):
    """Apply rate limits and OWASP security headers on every response."""

    async def dispatch(self, request: Request, call_next) -> Response:
        client_ip = request.client.host if request.client else "unknown"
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
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response
