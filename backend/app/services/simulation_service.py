"""Simulation service: list scenarios, submit attempts, update score."""

from __future__ import annotations

import json
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.simulation import SimulationAttempt, SimulationScenario
from app.schemas.simulation import SimulationAttemptRequest
from app.services import achievement_service, progress_service, rewards_service


async def get_scenarios(
    db: AsyncSession,
    category_id: Optional[str] = None,
    difficulty: Optional[str] = None,
) -> List[SimulationScenario]:
    stmt = select(SimulationScenario).where(SimulationScenario.is_active == True)  # noqa: E712
    if category_id:
        stmt = stmt.where(SimulationScenario.category_id == category_id)
    if difficulty:
        stmt = stmt.where(SimulationScenario.difficulty == difficulty)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_scenario(db: AsyncSession, scenario_id: str) -> Optional[SimulationScenario]:
    result = await db.execute(
        select(SimulationScenario).where(
            SimulationScenario.id == scenario_id,
            SimulationScenario.is_active == True,  # noqa: E712
        )
    )
    return result.scalar_one_or_none()


async def submit_attempt(
    db: AsyncSession,
    user_id: str,
    req: SimulationAttemptRequest,
) -> SimulationAttempt:
    scenario = await get_scenario(db, req.scenario_id)
    if not scenario:
        raise ValueError("Simulation scenario not found")

    expected_action = "reported"
    try:
        parsed = json.loads(scenario.scenario_data)
        if isinstance(parsed, dict) and isinstance(parsed.get("correct_action"), str):
            expected_action = parsed["correct_action"]
    except (ValueError, TypeError):
        pass

    is_correct = req.user_action == expected_action
    score = float(scenario.points) if is_correct else 0.0

    prev_correct = (
        await db.execute(
            select(SimulationAttempt.id)
            .where(
                SimulationAttempt.user_id == user_id,
                SimulationAttempt.scenario_id == req.scenario_id,
                SimulationAttempt.is_correct == True,  # noqa: E712
            )
            .limit(1)
        )
    ).scalars().first() is not None

    attempt = SimulationAttempt(
        user_id=user_id,
        scenario_id=req.scenario_id,
        user_action=req.user_action,
        is_correct=is_correct,
        score=score,
        time_taken_seconds=req.time_taken_seconds,
    )
    db.add(attempt)
    await db.commit()
    await db.refresh(attempt)

    await progress_service._update_streak(db, user_id)
    await progress_service.recalculate_score(db, user_id)
    if is_correct and not prev_correct:
        await rewards_service.grant_coins(
            db, user_id, 25, f"Spotted Scam in Lab: {scenario.title[:60]}", "simulation"
        )
    await achievement_service.check_and_award(db, user_id)
    return attempt


async def get_user_attempts(
    db: AsyncSession,
    user_id: str,
    limit: int = 20,
) -> List[SimulationAttempt]:
    result = await db.execute(
        select(SimulationAttempt)
        .where(SimulationAttempt.user_id == user_id)
        .order_by(SimulationAttempt.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())
