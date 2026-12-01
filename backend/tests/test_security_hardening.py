"""Comprehensive security hardening tests: sessions, hashing, ATO, SSRF, XSS, BAC, SSTI, headers, secret leak scan."""

from __future__ import annotations

import os
import re
import subprocess

import pytest
from httpx import AsyncClient
from sqlalchemy import select

from app.core.url_guard import validate_safe_https_url
from app.models.learning import LearningModule, ScamCategory
from app.models.user import User


async def _reg(client: AsyncClient, email: str, password: str = "StrongPassword@123") -> dict:
    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Security Tester",
            "email": email,
            "password": password,
            "user_type": "student",
            "language": "en",
        },
    )
    assert resp.status_code == 201, resp.text
    return resp.json()


@pytest.mark.asyncio
async def test_argon2id_password_hashing_and_complexity(client: AsyncClient, test_session_factory):
    # Weak passwords rejected at schema boundary
    for weak in ("short", "alllowercase1", "ALLUPPERCASE1", "NoDigitsHere"):
        bad = await client.post(
            "/api/v1/auth/register",
            json={
                "name": "Weak User",
                "email": "weak@example.com",
                "password": weak,
                "user_type": "student",
                "language": "en",
            },
        )
        assert bad.status_code == 422

    await _reg(client, "hashcheck@example.com", "KavachSecure@99")
    async with test_session_factory() as db:
        u = (await db.execute(select(User).where(User.email == "hashcheck@example.com"))).scalar_one()
        assert u.hashed_password.startswith("$argon2id$")
        assert "KavachSecure@99" not in u.hashed_password


@pytest.mark.asyncio
async def test_stateful_session_rotation_reuse_detection_and_logout(client: AsyncClient):
    reg_data = await _reg(client, "session@example.com")
    access1 = reg_data["access_token"]
    refresh1 = reg_data["refresh_token"]

    # Rotate refresh1 -> access2, refresh2
    rot = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh1})
    assert rot.status_code == 200
    rot_data = rot.json()
    access2 = rot_data["access_token"]
    refresh2 = rot_data["refresh_token"]
    assert refresh2 != refresh1

    # Replay stolen refresh1 -> MUST fail 401 AND revoke entire session family
    replay = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh1})
    assert replay.status_code == 401

    me_revoked = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access2}"})
    assert me_revoked.status_code == 401
    ref2_revoked = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh2})
    assert ref2_revoked.status_code == 401

    # Fresh login -> explicit server-side logout revokes both access and refresh tokens
    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "session@example.com", "password": "StrongPassword@123"},
    )
    assert login.status_code == 200
    tok3 = login.json()

    out = await client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {tok3['access_token']}"},
    )
    assert out.status_code == 200

    me_after_out = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {tok3['access_token']}"}
    )
    assert me_after_out.status_code == 401
    ref_after_out = await client.post(
        "/api/v1/auth/refresh", json={"refresh_token": tok3["refresh_token"]}
    )
    assert ref_after_out.status_code == 401

    # Original pre-logout access1 belongs to revoked first session
    me_old = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access1}"})
    assert me_old.status_code == 401


@pytest.mark.asyncio
async def test_supabase_ato_guards_unverified_and_admin_account(
    client: AsyncClient, test_session_factory, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import settings
    from app.services import auth_service

    class MockResp:
        def __init__(self, status_code: int, body: dict):
            self.status_code = status_code
            self._body = body

        def json(self) -> dict:
            return self._body

    class MockClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url: str, headers: dict):
            tok = headers.get("Authorization", "")
            if "unverified" in tok:
                return MockResp(
                    200,
                    {
                        "id": "sb-u1",
                        "email": "attacker@example.com",
                        "email_confirmed_at": None,
                        "user_metadata": {"email_verified": False},
                    },
                )
            if "admin-takeover" in tok:
                return MockResp(
                    200,
                    {
                        "id": "sb-adm",
                        "email": "superadmin@digikavach.in",
                        "email_confirmed_at": "2026-01-01T00:00:00Z",
                        "user_metadata": {"email_verified": True, "avatar_url": "javascript:alert(1)"},
                    },
                )
            return MockResp(
                200,
                {
                    "id": "sb-xss-avatar",
                    "email": "safeoauth@example.com",
                    "email_confirmed_at": "2026-01-01T00:00:00Z",
                    "user_metadata": {
                        "email_verified": True,
                        "avatar_url": "http://169.254.169.254/latest/meta-data/",
                    },
                },
            )

    # Create an admin user matching admin-takeover email
    from app.core.security import hash_password

    async with test_session_factory() as db:
        db.add(
            User(
                email="superadmin@digikavach.in",
                hashed_password=hash_password("AdminSuper@2026"),
                full_name="Root Admin",
                role_name="admin",
                preferred_language="en",
            )
        )
        await db.commit()

    monkeypatch.setattr(settings, "SUPABASE_URL", "https://example.supabase.co")
    monkeypatch.setattr(settings, "SUPABASE_ANON_KEY", "sb_publishable_test")
    monkeypatch.setattr(auth_service.httpx, "AsyncClient", MockClient)

    unverified = await client.post(
        "/api/v1/auth/supabase",
        json={"supabase_access_token": "unverified-token-value"},
    )
    assert unverified.status_code == 401

    ato_admin = await client.post(
        "/api/v1/auth/supabase",
        json={"supabase_access_token": "admin-takeover-token-value"},
    )
    assert ato_admin.status_code == 401

    # SSRF/HTTP avatar_url in OAuth metadata must be stripped cleanly without breaking login
    safe_res = await client.post(
        "/api/v1/auth/supabase",
        json={"supabase_access_token": "safe-oauth-token-value"},
    )
    assert safe_res.status_code == 200
    assert safe_res.json()["user"]["avatar_url"] is None


def test_ssrf_url_guard_blocks_internal_and_insecure_urls():
    blocked = [
        "http://example.com/api",
        "javascript:alert(1)",
        "https://localhost:8000/v1",
        "https://127.0.0.1/admin",
        "https://169.254.169.254/latest/meta-data/",
        "https://10.0.0.5/internal",
        "https://192.168.1.10/router",
        "https://[64:ff9b::7f00:1]/admin",
        "https://[64:ff9b::a9fe:a9fe]/latest/meta-data/",
        "https://metadata.google.internal/computeMetadata/v1/",
        "https://user:secret@example.com/v1",
    ]
    for bad in blocked:
        with pytest.raises(ValueError):
            validate_safe_https_url(bad)

    assert validate_safe_https_url("https://integrate.api.nvidia.com/v1") == "https://integrate.api.nvidia.com/v1"


@pytest.mark.asyncio
async def test_clickjacking_csp_cache_control_and_portal_xss_guards(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import settings

    reg = await _reg(client, "headers@example.com")
    me = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {reg['access_token']}"},
    )
    assert me.status_code == 200
    assert me.headers["x-frame-options"] == "DENY"
    assert me.headers["x-content-type-options"] == "nosniff"
    assert "frame-ancestors 'none'" in me.headers["content-security-policy"]
    assert "no-store" in me.headers["cache-control"]

    # Unsafe APK_DOWNLOAD_URL must never render an href into portal HTML
    monkeypatch.setattr(settings, "APK_DOWNLOAD_URL", "javascript:alert(document.cookie)")
    portal = await client.get("/", headers={"Accept": "text/html"})
    assert portal.status_code == 200
    assert "javascript:alert" not in portal.text
    assert "frame-ancestors 'none'" in portal.headers["content-security-policy"]


@pytest.mark.asyncio
async def test_profile_xss_avatar_unpublished_module_quiz_replay_and_ssti(
    client: AsyncClient, test_session_factory
):
    reg = await _reg(client, "exploits@example.com")
    headers = {"Authorization": f"Bearer {reg['access_token']}"}

    # 1. Profile avatar_url blocks javascript:/http:/SSRF links
    bad_avatar = await client.patch(
        "/api/v1/users/profile",
        json={"avatar_url": "javascript:alert(1)"},
        headers=headers,
    )
    assert bad_avatar.status_code == 422

    # 2. Progress submission against unpublished module rejected 404
    async with test_session_factory() as db:
        cat = (await db.execute(select(ScamCategory))).scalars().first()
        draft = LearningModule(
            category_id=cat.id,
            title="Secret Unpublished Module",
            slug="secret-draft-module",
            content="Draft content",
            difficulty="beginner",
            duration_minutes=5,
            is_published=False,
        )
        db.add(draft)
        await db.commit()
        draft_id = draft.id

    draft_prog = await client.post(
        "/api/v1/learning/progress",
        json={"module_id": draft_id, "progress_percent": 100, "completed": True},
        headers=headers,
    )
    assert draft_prog.status_code == 404

    # 3. Duplicate question_id replay attack in quiz submission blocked
    q_list = (await client.get("/api/v1/quizzes?limit=1", headers=headers)).json()
    q0 = q_list[0]
    replay_quiz = await client.post(
        "/api/v1/quizzes/attempts",
        json={
            "responses": [
                {"question_id": q0["id"], "selected_option_id": q0["options"][0]["id"]},
                {"question_id": q0["id"], "selected_option_id": q0["options"][0]["id"]},
            ],
            "time_taken_seconds": 10,
        },
        headers=headers,
    )
    assert replay_quiz.status_code == 400

    # 4. SSTI / Python format-string payload in analyzer does not evaluate or crash
    ssti_res = await client.post(
        "/api/v1/analyzer/analyze",
        json={
            "message": "Urgent KYC! Share OTP now {{7*7}} {0.__class__.__init__.__globals__}",
            "language": "en",
        },
        headers=headers,
    )
    assert ssti_res.status_code == 200
    body_text = str(ssti_res.json())
    assert "49" not in body_text or "Risk" in body_text


@pytest.mark.asyncio
async def test_admin_deactivation_revokes_sessions_and_rejects_bad_types(
    client: AsyncClient, test_session_factory
):
    victim = await _reg(client, "victim@example.com")
    victim_id = victim["user"]["id"]

    from app.core.security import hash_password

    async with test_session_factory() as db:
        db.add(
            User(
                email="secadmin@digikavach.in",
                hashed_password=hash_password("SecAdmin@2026"),
                full_name="Sec Admin",
                role_name="admin",
                preferred_language="en",
            )
        )
        await db.commit()

    admin_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "secadmin@digikavach.in", "password": "SecAdmin@2026"},
    )
    admin_hdrs = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Deactivate victim
    deact = await client.patch(
        f"/api/v1/admin/users/{victim_id}",
        json={"is_active": False},
        headers=admin_hdrs,
    )
    assert deact.status_code == 200

    # Victim's refresh token & access token must both fail
    assert (
        await client.post("/api/v1/auth/refresh", json={"refresh_token": victim["refresh_token"]})
    ).status_code == 401
    assert (
        await client.get(
            "/api/v1/auth/me", headers={"Authorization": f"Bearer {victim['access_token']}"}
        )
    ).status_code in (401, 403)

    # Malformed integer in admin content endpoint returns 400 rather than 500
    bad_content = await client.post(
        "/api/v1/admin/content",
        json={
            "action": "create",
            "resource_type": "category",
            "data": {"name": "Test", "display_order": "not-an-int"},
        },
        headers=admin_hdrs,
    )
    assert bad_content.status_code == 400


def test_no_credentials_tracked_in_git():
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    tracked = subprocess.check_output(["git", "ls-files"], cwd=repo_root, text=True).splitlines()

    secret_patterns = [
        re.compile("vercel_blob_" + "rw_[A-Za-z0-9_-]{10,}"),
        re.compile("npg" + "_[A-Za-z0-9]{10,}"),
        re.compile("ghp" + "_[A-Za-z0-9]{20,}"),
        re.compile("github_" + "pat_[A-Za-z0-9_]{20,}"),
        re.compile("nvapi" + "-[A-Za-z0-9_-]{20,}"),
    ]

    for rel_path in tracked:
        assert not rel_path.endswith(".env"), f"Tracked .env file: {rel_path}"
        full_path = os.path.join(repo_root, rel_path)
        if not os.path.isfile(full_path):
            continue
        try:
            with open(full_path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
        except OSError:
            continue
        for pat in secret_patterns:
            match = pat.search(content)
            if match:
                val = match.group(0)
                if "your-nvidia" in val or "your_" in val:
                    continue
                pytest.fail(f"Potential secret matching {pat.pattern} found in tracked file {rel_path}")
