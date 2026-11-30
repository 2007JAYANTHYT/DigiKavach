"""End-to-end multilingual coverage tests across Categories, Academy, Scam Lab, Quizzes, Analyzer, Rewards, and Achievements."""

from __future__ import annotations

import json

import pytest
from httpx import AsyncClient


async def _auth_headers(client: AsyncClient, email: str = "polyglot@example.com") -> dict:
    resp = await client.post(
        "/api/v1/auth/register",
        json={
            "name": "Ravi Kumar",
            "email": email,
            "password": "StrongPassword@123",
            "user_type": "student",
            "language": "en",
        },
    )
    assert resp.status_code == 201
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


@pytest.mark.asyncio
async def test_all_20_categories_and_modules_localized(client: AsyncClient):
    headers = await _auth_headers(client, "cats_mods@example.com")

    en_cats = (await client.get("/api/v1/learning/categories?lang=en", headers=headers)).json()
    en_mods = (await client.get("/api/v1/learning/modules?lang=en", headers=headers)).json()
    assert len(en_cats) == 20
    assert len(en_mods) == 20

    en_cat_by_slug = {c["slug"]: c for c in en_cats}
    en_mod_by_id = {m["id"]: m for m in en_mods}

    for lang in ("te", "hi", "kn"):
        loc_cats = (await client.get(f"/api/v1/learning/categories?lang={lang}", headers=headers)).json()
        loc_mods = (await client.get(f"/api/v1/learning/modules?lang={lang}", headers=headers)).json()
        assert len(loc_cats) == 20
        assert len(loc_mods) == 20

        for cat in loc_cats:
            en_cat = en_cat_by_slug[cat["slug"]]
            assert cat["name"] != en_cat["name"], f"Untranslated category name for {cat['slug']} in {lang}"
            assert cat["description"] != en_cat["description"], f"Untranslated description for {cat['slug']} in {lang}"

        for mod in loc_mods:
            en_mod = en_mod_by_id[mod["id"]]
            assert mod["title"] != en_mod["title"], f"Untranslated module title {mod['slug']} in {lang}"
            payload = json.loads(mod["content"])
            en_payload = json.loads(en_mod["content"])
            assert payload["what_is_this_scam"] != en_payload["what_is_this_scam"]
            assert payload["how_does_it_work"] != en_payload["how_does_it_work"]
            assert payload["realistic_example"] != en_payload["realistic_example"]
            # Ensure English category description is not verbatim spliced in localized modules
            for cat in en_cats:
                if mod["category_id"] == cat["id"]:
                    assert cat["description"] not in payload["what_is_this_scam"]
                    assert cat["description"] not in payload["how_does_it_work"]


@pytest.mark.asyncio
async def test_all_20_simulations_localized(client: AsyncClient):
    headers = await _auth_headers(client, "sims_i18n@example.com")

    en_sims = (await client.get("/api/v1/simulations?lang=en", headers=headers)).json()
    assert len(en_sims) == 20
    en_by_id = {s["id"]: s for s in en_sims}

    for lang in ("te", "hi", "kn"):
        loc_sims = (await client.get(f"/api/v1/simulations?lang={lang}", headers=headers)).json()
        assert len(loc_sims) == 20
        for sim in loc_sims:
            en_sim = en_by_id[sim["id"]]
            assert sim["title"] != en_sim["title"], f"Untranslated simulation title {sim['id']} in {lang}"
            assert sim["description"] != en_sim["description"]
            data = json.loads(sim["scenario_data"])
            en_data = json.loads(en_sim["scenario_data"])
            assert data["fictional_message"] != en_data["fictional_message"]
            assert data["explanation"] != en_data["explanation"]
            assert len(data["choices"]) == len(en_data["choices"]) == 3
            for idx, ch in enumerate(data["choices"]):
                assert ch["label"] != en_data["choices"][idx]["label"]
                assert ch["action"] == en_data["choices"][idx]["action"]


@pytest.mark.asyncio
async def test_all_100_quizzes_and_attempt_feedback_localized(client: AsyncClient):
    headers = await _auth_headers(client, "quiz_i18n@example.com")

    en_qs = (await client.get("/api/v1/quizzes?limit=100&lang=en", headers=headers)).json()
    assert len(en_qs) == 100
    en_by_id = {q["id"]: q for q in en_qs}

    for lang in ("te", "hi", "kn"):
        loc_qs = (await client.get(f"/api/v1/quizzes?limit=100&lang={lang}", headers=headers)).json()
        assert len(loc_qs) == 100
        for q in loc_qs:
            en_q = en_by_id[q["id"]]
            assert q["question_text"] != en_q["question_text"], f"Untranslated quiz Q {q['id']} in {lang}"
            assert len(q["options"]) == 4
            for idx, opt in enumerate(q["options"]):
                assert opt["option_text"] != en_q["options"][idx]["option_text"]

        # Verify quiz attempt returns localized feedback explanation
        first_q = loc_qs[0]
        res = await client.post(
            "/api/v1/quizzes/attempts",
            json={
                "category_id": first_q["category_id"],
                "responses": [{"question_id": first_q["id"], "selected_option_id": first_q["options"][0]["id"]}],
                "time_taken_seconds": 12,
                "language": lang,
            },
            headers=headers,
        )
        assert res.status_code == 201
        fb = res.json()["feedback"][0]
        assert fb["explanation"]
        en_res = await client.post(
            "/api/v1/quizzes/attempts",
            json={
                "category_id": first_q["category_id"],
                "responses": [{"question_id": first_q["id"], "selected_option_id": first_q["options"][0]["id"]}],
                "time_taken_seconds": 12,
                "language": "en",
            },
            headers=headers,
        )
        assert fb["explanation"] != en_res.json()["feedback"][0]["explanation"]


@pytest.mark.asyncio
async def test_analyzer_rewards_and_achievements_localized(client: AsyncClient):
    headers = await _auth_headers(client, "feat_i18n@example.com")

    sample_scam = "URGENT: Your SBI KYC expired today! Click http://bit.ly/verify-kyc and enter OTP immediately."
    en_an = (
        await client.post(
            "/api/v1/analyzer/analyze",
            json={"message": sample_scam, "consent_external_ai": False, "language": "en"},
            headers=headers,
        )
    ).json()

    en_ach = (await client.get("/api/v1/users/achievements?lang=en", headers=headers)).json()
    en_wlt = (await client.get("/api/v1/rewards/wallet?lang=en", headers=headers)).json()
    assert len(en_ach) == 5
    assert len(en_wlt["catalog"]) == 6

    for lang in ("te", "hi", "kn"):
        loc_an = (
            await client.post(
                "/api/v1/analyzer/analyze",
                json={"message": sample_scam, "consent_external_ai": False, "language": lang},
                headers=headers,
            )
        ).json()
        assert loc_an["risk_level"] == en_an["risk_level"] == "high"
        assert loc_an["risk_label"] != en_an["risk_label"]
        assert loc_an["summary"] != en_an["summary"]
        assert loc_an["disclaimer"] != en_an["disclaimer"]
        assert loc_an["recommended_actions"] != en_an["recommended_actions"]
        assert loc_an["verification_steps"] != en_an["verification_steps"]
        assert loc_an["matched_rules"][0]["description"] != en_an["matched_rules"][0]["description"]

        loc_ach = (await client.get(f"/api/v1/users/achievements?lang={lang}", headers=headers)).json()
        for idx, item in enumerate(loc_ach):
            assert item["name"] != en_ach[idx]["name"]
            assert item["description"] != en_ach[idx]["description"]

        loc_wlt = (await client.get(f"/api/v1/rewards/wallet?lang={lang}", headers=headers)).json()
        for idx, r in enumerate(loc_wlt["catalog"]):
            assert r["title"] != en_wlt["catalog"][idx]["title"]
            assert r["description"] != en_wlt["catalog"][idx]["description"]
