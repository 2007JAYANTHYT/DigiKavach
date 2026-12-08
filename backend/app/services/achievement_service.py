"""Achievement service: check and award achievements."""

from __future__ import annotations

import json
from typing import List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.achievement import Achievement, UserAchievement
from app.models.progress import CyberSafetyScore, UserProgress
from app.models.quiz import QuizAttempt


async def get_user_achievements(db: AsyncSession, user_id: str, language: str = "en") -> List[dict]:
    """Return all achievements with an ``earned_at`` if the user has them."""
    from app.database.features_i18n import localize_achievement

    result = await db.execute(select(Achievement))
    achievements = list(result.scalars().all())

    ua_result = await db.execute(
        select(UserAchievement).where(UserAchievement.user_id == user_id)
    )
    earned_map = {ua.achievement_id: ua.earned_at for ua in ua_result.scalars().all()}

    out = []
    for a in achievements:
        loc_name, loc_desc = localize_achievement(a.name, a.description, language)
        out.append({
            "id": a.id,
            "name": loc_name,
            "description": loc_desc,
            "icon": a.icon,
            "points": a.points,
            "earned_at": earned_map.get(a.id),
        })
    return out


async def check_and_award(db: AsyncSession, user_id: str) -> List[str]:
    """Evaluate all achievements and award any newly earned ones. Returns list of newly awarded names."""
    result = await db.execute(select(Achievement))
    all_achievements = list(result.scalars().all())

    ua_result = await db.execute(
        select(UserAchievement.achievement_id).where(UserAchievement.user_id == user_id)
    )
    already_earned = {row[0] for row in ua_result.all()}

    newly_awarded: list[str] = []

    for ach in all_achievements:
        if ach.id in already_earned:
            continue
        try:
            criteria = json.loads(ach.criteria)
        except (json.JSONDecodeError, TypeError):
            continue

        earned = await _evaluate_criteria(db, user_id, criteria)
        if earned:
            ua = UserAchievement(user_id=user_id, achievement_id=ach.id)
            db.add(ua)
            newly_awarded.append(ach.name)

    if newly_awarded:
        await db.commit()
    return newly_awarded


async def _evaluate_criteria(db: AsyncSession, user_id: str, criteria: dict) -> bool:
    ctype = criteria.get("type")

    if ctype == "modules_completed":
        threshold = criteria.get("count", 1)
        result = await db.execute(
            select(UserProgress).where(
                UserProgress.user_id == user_id,
                UserProgress.completed == True,
            )
        )
        return len(list(result.scalars().all())) >= threshold

    if ctype == "quiz_score":
        min_score = criteria.get("min_score", 80)
        result = await db.execute(
            select(QuizAttempt.id)
            .where(
                QuizAttempt.user_id == user_id,
                QuizAttempt.score >= min_score,
            )
            .limit(1)
        )
        return result.scalars().first() is not None

    if ctype == "total_points":
        threshold = criteria.get("count", 100)
        result = await db.execute(
            select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id)
        )
        score = result.scalar_one_or_none()
        return bool(score and score.total_points >= threshold)

    if ctype == "quiz_attempts":
        threshold = criteria.get("count", 5)
        result = await db.execute(
            select(QuizAttempt).where(QuizAttempt.user_id == user_id)
        )
        return len(list(result.scalars().all())) >= threshold

    if ctype == "first_login":
        return True  # awarded on first quiz or module completion

    return False
