"""Authentication, authorization, and rate limiting tests."""

from __future__ import annotations

import pytest
from httpx import AsyncClient

from app.middleware.rate_limit import rate_limiter


@pytest.mark.asyncio
async def test_register_login_refresh_me_flow(client: AsyncClient):
    # Register student
    reg_resp = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Aarav Sharma",
            "email": "aarav@example.com",
            "password": "StrongPassword@123",
            "user_type": "student",
            "language": "hi",
        },
    )
    assert reg_resp.status_code == 201
    reg_data = reg_resp.json()
    assert reg_data["access_token"]
    assert reg_data["refresh_token"]
    assert reg_data["user"]["email"] == "aarav@example.com"
    assert reg_data["user"]["role"] == "student"
    assert reg_data["user"]["language"] == "hi"

    # Duplicate email rejected
    dup_resp = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Duplicate",
            "email": "aarav@example.com",
            "password": "StrongPassword@123",
            "user_type": "student",
            "language": "en",
        },
    )
    assert dup_resp.status_code == 400

    # Login
    login_resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "aarav@example.com", "password": "StrongPassword@123"},
    )
    assert login_resp.status_code == 200
    tokens = login_resp.json()
    access = tokens["access_token"]
    refresh = tokens["refresh_token"]

    # Me
    me_resp = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["name"] == "Aarav Sharma"

    # Refresh
    ref_resp = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh})
    assert ref_resp.status_code == 200
    assert ref_resp.json()["access_token"]


@pytest.mark.asyncio
async def test_admin_privilege_escalation_blocked(client: AsyncClient):
    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Sneaky User",
            "email": "sneaky@example.com",
            "password": "StrongPassword@123",
            "user_type": "admin",
            "language": "en",
        },
    )
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_protected_routes_and_admin_rbac(client: AsyncClient):
    # Unauthenticated returns 401
    unauth = await client.get("/api/v1/learning/categories")
    assert unauth.status_code == 401

    # Register normal user
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Priya Nair",
            "email": "priya@example.com",
            "password": "StrongPassword@123",
            "user_type": "senior",
            "language": "kn",
        },
    )
    user_token = reg.json()["access_token"]

    # Non-admin blocked from admin endpoints
    forb = await client.get(
        "/api/v1/admin/analytics",
        headers={"Authorization": f"Bearer {user_token}"},
    )
    assert forb.status_code == 403

    # Admin login works
    admin_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "admin@cybershield.in", "password": "CyberShield@2024"},
    )
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["access_token"]

    analytics = await client.get(
        "/api/v1/admin/analytics",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert analytics.status_code == 200
    data = analytics.json()
    assert data["categories_count"] == 20
    assert data["modules_count"] == 20
    assert data["total_users"] >= 2


@pytest.mark.asyncio
async def test_rate_limiter_enforced_on_login(client: AsyncClient):
    rate_limiter.clear()
    rate_limiter.enabled = True
    try:
        statuses = []
        for _ in range(12):
            r = await client.post(
                "/api/v1/auth/login",
                json={"email": "nobody@example.com", "password": "wrong"},
            )
            statuses.append(r.status_code)
        assert 429 in statuses
    finally:
        rate_limiter.enabled = False
        rate_limiter.clear()
