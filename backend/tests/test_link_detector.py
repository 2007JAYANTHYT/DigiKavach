"""Tests for the SSRF-safe Phishing Link Detector endpoint & heuristics."""

from __future__ import annotations

import pytest
from httpx import AsyncClient


async def _auth_headers(client: AsyncClient, email: str) -> dict[str, str]:
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Link Tester",
            "email": email,
            "password": "StrongPassword@123",
            "user_type": "student",
            "language": "en",
        },
    )
    assert reg.status_code == 201, reg.text
    return {"Authorization": f"Bearer {reg.json()['access_token']}"}


@pytest.mark.asyncio
async def test_link_detector_flags_phishing_patterns_without_network_calls(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import settings
    from app.services import analyzer_service

    # Guarantee zero outbound HTTP fetches when VirusTotal is disabled and no AI consent is given
    monkeypatch.setattr(settings, "VIRUSTOTAL_API_KEY", "")

    async def _forbid_http(*_args, **_kwargs):
        raise AssertionError("Link detector must never send outbound HTTP requests!")

    monkeypatch.setattr(analyzer_service.httpx, "AsyncClient", _forbid_http)
    headers = await _auth_headers(client, "linktest@example.com")

    # 1. Brand impersonation + suspicious TLD + phishing keywords + insecure HTTP
    r1 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "http://sbi-kyc-verify.secure-update.xyz/login?otp=1234", "language": "en"},
        headers=headers,
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["risk_level"] == "high"
    assert d1["risk_score"] >= 50
    codes1 = {i["code"] for i in d1["indicators"]}
    assert {"brand_impersonation", "suspicious_tld", "insecure_http", "suspicious_keywords"} <= codes1
    assert d1["parsed"]["impersonated_brand"] == "State Bank of India (SBI)"
    assert d1["parsed"]["defanged_url"].startswith("hxxp://")
    assert "[.]" in d1["parsed"]["defanged_url"]

    # 2. Embedded @ credential trick + APK sideloading
    r2 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://hdfcbank.com@evil-drop.top/bill-update.apk", "language": "en"},
        headers=headers,
    )
    assert r2.status_code == 200
    codes2 = {i["code"] for i in r2.json()["indicators"]}
    assert {"embedded_credentials", "dangerous_download", "suspicious_tld"} <= codes2
    assert r2.json()["risk_level"] == "high"

    # 3. IP host + non-standard port
    r3 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "http://103.21.244.10:8080/netbanking/verify", "language": "en"},
        headers=headers,
    )
    assert r3.status_code == 200
    codes3 = {i["code"] for i in r3.json()["indicators"]}
    assert {"ip_address_host", "non_standard_port", "insecure_http"} <= codes3
    assert r3.json()["risk_level"] == "high"

    # 4. Punycode homograph
    r4 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://xn--sb-kva.com/login", "language": "en"},
        headers=headers,
    )
    assert r4.status_code == 200
    assert "punycode_homograph" in {i["code"] for i in r4.json()["indicators"]}

    # 5. Dangerous javascript: URI scheme
    r5 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "javascript:alert(document.cookie)", "language": "en"},
        headers=headers,
    )
    assert r5.status_code == 200
    assert r5.json()["risk_level"] == "high"
    assert r5.json()["parsed"]["defanged_url"] == "javascript[:]//[BLOCKED_URI]"

    # 6. URL shortener
    r6 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://bit.ly/fake-kyc-demo", "language": "en"},
        headers=headers,
    )
    assert r6.status_code == 200
    assert r6.json()["risk_level"] in ("moderate", "high")
    assert "url_shortener" in {i["code"] for i in r6.json()["indicators"]}

    # 7. Recognized official Indian domain -> Low risk & marked official
    r7 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://cybercrime.gov.in/", "language": "en"},
        headers=headers,
    )
    assert r7.status_code == 200
    d7 = r7.json()
    assert d7["risk_level"] == "low"
    assert d7["parsed"]["is_official_domain"] is True
    assert d7["parsed"]["impersonated_brand"] is None

    # 8. Invalid non-URL text -> unknown
    r8 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "not a url at all", "language": "en"},
        headers=headers,
    )
    assert r8.status_code == 200
    assert r8.json()["risk_level"] == "unknown"


@pytest.mark.asyncio
@pytest.mark.parametrize("lang", ["en", "hi", "te", "kn"])
async def test_link_detector_multilingual_responses(client: AsyncClient, lang: str, monkeypatch: pytest.MonkeyPatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "VIRUSTOTAL_API_KEY", "")
    headers = await _auth_headers(client, f"link_{lang}@example.com")
    resp = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "http://paytm-reward-claim.xyz/verify", "language": lang},
        headers=headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["risk_level"] == "high"
    assert len(data["indicators"]) >= 3
    assert len(data["recommended_actions"]) >= 2
    assert len(data["disclaimer"]) > 10


@pytest.mark.asyncio
async def test_link_detector_consent_gated_ai_strips_query_secrets(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
):
    from app.core.config import settings
    from app.services import analyzer_service

    captured: dict = {}

    class MockResp:
        def raise_for_status(self) -> None:
            return None

        def json(self) -> dict:
            return {
                "choices": [
                    {"message": {"content": "This defanged URL impersonates PhonePe on an untrusted domain."}}
                ]
            }

    class MockAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url: str, json: dict, headers: dict):
            captured["json"] = json
            return MockResp()

    monkeypatch.setattr(settings, "VIRUSTOTAL_API_KEY", "")
    monkeypatch.setattr(settings, "AI_PROVIDER", "nvidia")
    monkeypatch.setattr(settings, "AI_API_KEY", "nvapi-link-test")
    monkeypatch.setattr(settings, "AI_BASE_URL", "https://integrate.api.nvidia.com/v1")
    monkeypatch.setattr(settings, "AI_MODEL", "qwen/qwen4-35b-a3b")
    monkeypatch.setattr(analyzer_service.httpx, "AsyncClient", MockAsyncClient)

    headers = await _auth_headers(client, "link_ai@example.com")
    resp = await client.post(
        "/api/v1/analyzer/check-link",
        json={
            "url": "https://user:secretpass@phonepe-refund.click/claim?otp=998877&phone=9876543210",
            "consent_external_ai": True,
            "language": "en",
        },
        headers=headers,
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["analysis_mode"] == "hybrid_ai"
    assert "PhonePe" in data["ai_analysis"]
    sent = str(captured["json"]["messages"])
    assert "secretpass" not in sent
    assert "998877" not in sent
    assert "9876543210" not in sent
    assert "hxxps://" in sent


@pytest.mark.asyncio
async def test_link_detector_requires_auth(client: AsyncClient):
    resp = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://example.com"},
    )
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_link_detector_virustotal_malicious_clean_404_and_secret_stripping(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
):
    import base64

    from app.core.config import settings
    from app.services import analyzer_service

    calls: list[dict] = []
    next_response = {"status_code": 200, "json": {}}

    class MockResp:
        def __init__(self, status_code: int, body: dict):
            self.status_code = status_code
            self._body = body

        def json(self) -> dict:
            return self._body

    class MockVTClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url: str, headers: dict):
            calls.append({"url": url, "headers": headers})
            return MockResp(next_response["status_code"], next_response["json"])

    monkeypatch.setattr(settings, "VIRUSTOTAL_API_KEY", "vt-unit-test-key")
    monkeypatch.setattr(settings, "VIRUSTOTAL_BASE_URL", "https://www.virustotal.com/api/v3")
    monkeypatch.setattr(analyzer_service.httpx, "AsyncClient", MockVTClient)

    headers = await _auth_headers(client, "vt_test@example.com")

    # 1. Malicious verdict elevates risk score & extracts engines; secrets are stripped from base64 url_id
    next_response["status_code"] = 200
    next_response["json"] = {
        "data": {
            "attributes": {
                "reputation": -15,
                "last_analysis_date": 1730000000,
                "last_analysis_stats": {"malicious": 4, "suspicious": 1, "harmless": 60, "undetected": 5},
                "last_analysis_results": {
                    "Google Safe Browsing": {"category": "malicious"},
                    "Phishtank": {"category": "malicious"},
                    "ESET": {"category": "suspicious"},
                },
                "categories": {"Forcepoint": "phishing"},
            }
        }
    }
    r1 = await client.post(
        "/api/v1/analyzer/check-link",
        json={
            "url": "https://user:supersecret@unknown-portal.org/claim?otp=445566&phone=9876543210",
            "check_virustotal": True,
            "language": "en",
        },
        headers=headers,
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["risk_level"] == "high"
    assert d1["risk_score"] >= 85
    assert d1["analysis_mode"] == "static_virustotal"
    assert d1["virustotal"]["status"] == "checked"
    assert d1["virustotal"]["malicious"] == 4
    assert "Google Safe Browsing" in d1["virustotal"]["flagged_engines"]
    assert calls[0]["url"].startswith("https://www.virustotal.com/api/v3/urls/")
    assert calls[0]["headers"]["x-apikey"] == "vt-unit-test-key"
    raw_b64 = calls[0]["url"].rsplit("/", 1)[-1]
    padded = raw_b64 + "=" * (-len(raw_b64) % 4)
    decoded_url = base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8")
    assert "supersecret" not in decoded_url
    assert "445566" not in decoded_url
    assert "9876543210" not in decoded_url

    # 2. Private/loopback IP skips VirusTotal completely (SSRF/privacy protection)
    prev_calls = len(calls)
    r2 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "http://127.0.0.1:8000/admin", "check_virustotal": True, "language": "en"},
        headers=headers,
    )
    assert r2.status_code == 200
    assert r2.json()["virustotal"]["status"] == "skipped"
    assert len(calls) == prev_calls

    # 3. 404 Not Found degrades cleanly to not_indexed
    next_response["status_code"] = 404
    next_response["json"] = {}
    r3 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://brandnew-example.org/", "check_virustotal": True, "language": "en"},
        headers=headers,
    )
    assert r3.status_code == 200
    assert r3.json()["virustotal"]["status"] == "not_indexed"

    # 4. 429 rate limit degrades cleanly to unavailable
    next_response["status_code"] = 429
    r4 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://example.org/", "check_virustotal": True, "language": "en"},
        headers=headers,
    )
    assert r4.status_code == 200
    assert r4.json()["virustotal"]["status"] == "unavailable"

    # 5. Disabled when user unchecks check_virustotal
    prev_calls = len(calls)
    r5 = await client.post(
        "/api/v1/analyzer/check-link",
        json={"url": "https://example.org/", "check_virustotal": False, "language": "en"},
        headers=headers,
    )
    assert r5.status_code == 200
    assert r5.json()["virustotal"]["status"] == "disabled"
    assert len(calls) == prev_calls
