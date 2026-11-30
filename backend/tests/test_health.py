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
async def test_root_android_portal_json_and_html(client: AsyncClient):
    json_resp = await client.get("/", headers={"Accept": "application/json"})
    assert json_resp.status_code == 200
    assert json_resp.json()["service"] == "digikavach-android-backend"

    html_resp = await client.get("/", headers={"Accept": "text/html"})
    assert html_resp.status_code == 200
    assert "DigiKavach" in html_resp.text
    assert "in.digikavach.app" in html_resp.text


def test_postgres_url_normalization_and_cors():
    from app.core.config import Settings
    from app.database.session import prepare_database_connection

    url, args = prepare_database_connection(
        "postgresql://user:pass@ep-cool-123.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    )
    assert url.startswith("postgresql+asyncpg://user:pass@ep-cool-123.us-east-2.aws.neon.tech/neondb")
    assert "sslmode" not in url
    assert "channel_binding" not in url
    assert args == {"ssl": True}

    legacy_url, legacy_args = prepare_database_connection(
        "postgres://u:p@db.ojiamzzwuycfoirjotpf.supabase.co:5432/postgres"
    )
    assert legacy_url.startswith("postgresql+asyncpg://")
    assert legacy_args == {"ssl": True}

    cfg = Settings(CORS_ORIGINS="https://custom.example.com")
    assert "https://custom.example.com" in cfg.cors_origins_list
    assert "https://localhost" in cfg.cors_origins_list
    assert "capacitor://localhost" in cfg.cors_origins_list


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
