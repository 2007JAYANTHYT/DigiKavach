"""User profile, progress, score, achievements, and privacy-conscious leaderboard."""

from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.progress import CyberSafetyScore
from app.models.user import User, UserProfile
from app.schemas.user import (
    AchievementResponse,
    ProfileResponse,
    ProfileUpdate,
    ProgressResponse,
    ScoreResponse,
    UserDashboardResponse,
)
from app.services import achievement_service, progress_service

router = APIRouter(prefix="/users", tags=["Users"])


class LeaderboardEntry(BaseModel):
    rank: int
    display_name: str
    total_points: int
    level: int
    overall_score: float
    is_current_user: bool = False


class LanguageUpdate(BaseModel):
    language: str = Field(pattern="^(en|te|hi|kn)$")


def _mask_display_name(full_name: str) -> str:
    parts = [p for p in full_name.strip().split() if p]
    if not parts:
        return "Cyber Learner"
    if len(parts) == 1:
        return parts[0][:12]
    return f"{parts[0]} {parts[-1][0].upper()}."


@router.get("/profile", response_model=ProfileResponse)
async def get_profile(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProfileResponse:
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        await db.commit()
        await db.refresh(profile)
    return ProfileResponse.model_validate(profile)


@router.patch("/profile", response_model=ProfileResponse)
async def update_profile(
    req: ProfileUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProfileResponse:
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)

    for field, value in req.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    await db.commit()
    await db.refresh(profile)
    return ProfileResponse.model_validate(profile)


@router.patch("/language")
async def update_language(
    req: LanguageUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    current_user.preferred_language = req.language
    await db.commit()
    return {"language": current_user.preferred_language}


@router.get("/progress", response_model=List[ProgressResponse])
async def get_progress(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[ProgressResponse]:
    items = await progress_service.get_user_progress(db, current_user.id)
    return [ProgressResponse.model_validate(i) for i in items]


@router.get("/score", response_model=ScoreResponse)
async def get_user_score(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ScoreResponse:
    score = await progress_service.get_score(db, current_user.id)
    return ScoreResponse.model_validate(score)


@router.get("/achievements", response_model=List[AchievementResponse])
async def get_achievements(
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[AchievementResponse]:
    items = await achievement_service.get_user_achievements(db, current_user.id, language=lang)
    return [AchievementResponse(**item) for item in items]


@router.get("/dashboard", response_model=UserDashboardResponse)
async def get_user_dashboard(
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserDashboardResponse:
    score = await progress_service.get_score(db, current_user.id)
    progress = await progress_service.get_user_progress(db, current_user.id)
    achievements = await achievement_service.get_user_achievements(db, current_user.id, language=lang)
    streak = await progress_service.get_streak(db, current_user.id)
    return UserDashboardResponse(
        score=ScoreResponse.model_validate(score),
        progress=[ProgressResponse.model_validate(p) for p in progress],
        achievements=[AchievementResponse(**a) for a in achievements],
        streak=streak,
    )


@router.get("/leaderboard", response_model=List[LeaderboardEntry])
async def get_leaderboard(
    limit: int = Query(default=10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[LeaderboardEntry]:
    result = await db.execute(
        select(CyberSafetyScore, User)
        .join(User, User.id == CyberSafetyScore.user_id)
        .where(User.is_active == True, User.role_name != "admin")  # noqa: E712
        .order_by(CyberSafetyScore.total_points.desc(), CyberSafetyScore.overall_score.desc())
        .limit(limit)
    )
    rows = result.all()
    return [
        LeaderboardEntry(
            rank=idx,
            display_name=_mask_display_name(u.full_name),
            total_points=s.total_points,
            level=s.level,
            overall_score=s.overall_score,
            is_current_user=(u.id == current_user.id),
        )
        for idx, (s, u) in enumerate(rows, start=1)
    ]
