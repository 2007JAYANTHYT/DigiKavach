"""Health and emergency public endpoint tests."""

from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    resp = await client.get("/api/v1/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert resp.headers.get("X-Content-Type-Options") == "nosniff"
    assert resp.headers.get("X-Frame-Options") == "DENY"


@pytest.mark.asyncio
@pytest.mark.parametrize("lang", ["en", "te", "hi", "kn"])
async def test_emergency_resources_multilingual(client: AsyncClient, lang: str):
    resp = await client.get(f"/api/v1/emergency/resources?lang={lang}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["helpline"] == "1930"
    assert data["portal_url"] == "https://cybercrime.gov.in/"
    assert data["language"] == lang
    assert len(data["checklist"]) >= 5
