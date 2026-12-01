"""Tests for the Rewards System and Supabase Google OAuth token exchange."""

from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_rewards_wallet_daily_bonus_and_redemption(client: AsyncClient):
    # Register user (earns 25 welcome bonus coins)
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Meera Iyer",
            "email": "meera@example.com",
            "password": "StrongPassword@123",
            "user_type": "student",
            "language": "en",
        },
    )
    assert reg.status_code == 201
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # Initial wallet should have 25 welcome coins & 6 catalog items
    wallet = await client.get("/api/v1/rewards/wallet", headers=headers)
    assert wallet.status_code == 200
    w_data = wallet.json()
    assert w_data["balance"] == 25
    assert w_data["daily_bonus_available"] is True
    assert len(w_data["catalog"]) == 6

    # Claim daily bonus (+15 -> 40 coins)
    daily = await client.post("/api/v1/rewards/daily-bonus", headers=headers)
    assert daily.status_code == 200
    assert daily.json()["awarded"] == 15
    assert daily.json()["balance"] == 40

    # Duplicate daily bonus same day rejected
    daily_dup = await client.post("/api/v1/rewards/daily-bonus", headers=headers)
    assert daily_dup.status_code == 400

    # Redeem 40-coin starter badge
    starter_item = next(i for i in w_data["catalog"] if i["cost_points"] == 40)
    redeem = await client.post(f"/api/v1/rewards/redeem/{starter_item['id']}", headers=headers)
    assert redeem.status_code == 200
    r_data = redeem.json()
    assert r_data["balance"] == 0
    assert r_data["claim_code"].startswith("DK-")

    # Cannot redeem same reward twice
    redeem_dup = await client.post(f"/api/v1/rewards/redeem/{starter_item['id']}", headers=headers)
    assert redeem_dup.status_code == 400


@pytest.mark.asyncio
async def test_supabase_oauth_exchange_success_and_invalid(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import settings
    from app.services import auth_service

    class MockResp:
        def __init__(self, status_code: int, body: dict):
            self.status_code = status_code
            self._body = body

        def json(self) -> dict:
            return self._body

    class MockAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url: str, headers: dict):
            if headers.get("Authorization") == "Bearer valid-google-sb-token":
                return MockResp(
                    200,
                    {
                        "id": "sb-user-123",
                        "email": "googleuser@example.com",
                        "email_confirmed_at": "2026-01-01T00:00:00Z",
                        "user_metadata": {
                            "full_name": "Jayanth T",
                            "avatar_url": "https://example.com/avatar.png",
                            "email_verified": True,
                        },
                    },
                )
            return MockResp(401, {"msg": "Invalid JWT"})

    monkeypatch.setattr(settings, "SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setattr(settings, "SUPABASE_ANON_KEY", "sb_publishable_test")
    monkeypatch.setattr(auth_service.httpx, "AsyncClient", MockAsyncClient)

    # Valid token creates user, grants 25 welcome coins, returns DigiKavach JWT
    resp = await client.post(
        "/api/v1/auth/supabase",
        json={
            "supabase_access_token": "valid-google-sb-token",
            "user_type": "student",
            "language": "te",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["access_token"]
    assert data["user"]["email"] == "googleuser@example.com"
    assert data["user"]["name"] == "Jayanth T"
    assert data["user"]["role"] == "student"

    # Invalid token rejected with 401
    bad = await client.post(
        "/api/v1/auth/supabase",
        json={"supabase_access_token": "invalid-token-123456"},
    )
    assert bad.status_code == 401
