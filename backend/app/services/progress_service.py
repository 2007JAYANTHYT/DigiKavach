"""Progress tracking service."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.progress import CyberSafetyScore, LearningStreak, UserProgress
from app.schemas.learning import ProgressUpdate


async def update_progress(
    db: AsyncSession,
    user_id: str,
    req: ProgressUpdate,
) -> UserProgress:
    result = await db.execute(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.module_id == req.module_id,
        )
    )
    progress = result.scalar_one_or_none()

    if progress:
        progress.progress_percent = req.progress_percent
        progress.completed = req.completed or req.progress_percent >= 100.0
        progress.last_accessed_at = datetime.now(timezone.utc)
    else:
        progress = UserProgress(
            user_id=user_id,
            module_id=req.module_id,
            progress_percent=req.progress_percent,
            completed=req.completed or req.progress_percent >= 100.0,
        )
        db.add(progress)

    await db.commit()
    await db.refresh(progress)

    await _update_streak(db, user_id)
    await recalculate_score(db, user_id)
    return progress


async def get_user_progress(db: AsyncSession, user_id: str) -> List[UserProgress]:
    result = await db.execute(
        select(UserProgress).where(UserProgress.user_id == user_id)
    )
    return list(result.scalars().all())


async def get_score(db: AsyncSession, user_id: str) -> CyberSafetyScore:
    result = await db.execute(
        select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id)
    )
    score = result.scalar_one_or_none()
    if not score:
        score = CyberSafetyScore(user_id=user_id)
        db.add(score)
        await db.commit()
        await db.refresh(score)
    return score


async def recalculate_score(db: AsyncSession, user_id: str) -> CyberSafetyScore:
    """Recalculate the user's educational cyber safety score (0-100)."""
    from app.models.quiz import QuizAttempt
    from app.models.simulation import SimulationAttempt

    prog_result = await db.execute(
        select(UserProgress).where(
            UserProgress.user_id == user_id,
            UserProgress.completed == True,  # noqa: E712
        )
    )
    completed_modules = len(list(prog_result.scalars().all()))

    quiz_result = await db.execute(
        select(QuizAttempt.score).where(QuizAttempt.user_id == user_id)
    )
    quiz_scores = [row[0] for row in quiz_result.all()]
    avg_quiz = sum(quiz_scores) / len(quiz_scores) if quiz_scores else 0.0

    sim_result = await db.execute(
        select(SimulationAttempt.is_correct, SimulationAttempt.score).where(
            SimulationAttempt.user_id == user_id
        )
    )
    sim_rows = sim_result.all()
    avg_sim = (
        sum(100.0 if row[0] else 0.0 for row in sim_rows) / len(sim_rows)
        if sim_rows
        else 0.0
    )
    sim_points = sum(row[1] for row in sim_rows)

    total_points = int(sum(quiz_scores) + sim_points + completed_modules * 10)
    module_component = min(completed_modules * 5, 30)
    overall = min(100.0, avg_quiz * 0.4 + avg_sim * 0.3 + module_component)
    level = max(1, total_points // 100 + 1)

    result = await db.execute(
        select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id)
    )
    score = result.scalar_one_or_none()
    if not score:
        score = CyberSafetyScore(user_id=user_id)
        db.add(score)

    score.overall_score = round(overall, 2)
    score.quiz_score = round(avg_quiz, 2)
    score.simulation_score = round(avg_sim, 2)
    score.modules_completed = completed_modules
    score.total_points = total_points
    score.level = level

    await db.commit()
    await db.refresh(score)
    return score


async def get_streak(db: AsyncSession, user_id: str) -> int:
    result = await db.execute(
        select(LearningStreak).where(LearningStreak.user_id == user_id)
    )
    streak = result.scalar_one_or_none()
    return streak.current_streak if streak else 0


async def _update_streak(db: AsyncSession, user_id: str) -> None:
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(LearningStreak).where(LearningStreak.user_id == user_id)
    )
    streak = result.scalar_one_or_none()

    if not streak:
        streak = LearningStreak(
            user_id=user_id,
            current_streak=1,
            longest_streak=1,
            last_activity_date=now,
        )
        db.add(streak)
    else:
        if streak.last_activity_date:
            diff = (now.date() - streak.last_activity_date.date()).days
            if diff == 1:
                streak.current_streak += 1
            elif diff > 1:
                streak.current_streak = 1
        else:
            streak.current_streak = 1
        streak.longest_streak = max(streak.longest_streak, streak.current_streak)
        streak.last_activity_date = now

    await db.commit()
