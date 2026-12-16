"""User profile, progress, score, achievements, and privacy-conscious leaderboard."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.achievement import UserAchievement
from app.models.admin import AdminAuditLog
from app.models.progress import CyberSafetyScore, LearningStreak, UserProgress
from app.models.quiz import QuizAttempt, QuizResponse
from app.models.rewards import RewardTransaction, UserRewardClaim
from app.models.session import UserSession
from app.models.simulation import SimulationAttempt
from app.models.user import User, UserProfile
from app.schemas.user import (
    AchievementResponse,
    ProfileResponse,
    ProfileUpdate,
    ProgressResponse,
    ScoreResponse,
    UserDashboardResponse,
)
from app.services import achievement_service, auth_service, progress_service, rewards_service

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


class DeleteAccountRequest(BaseModel):
    confirm_text: str = Field(min_length=1, max_length=20)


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


@router.get("/me/export")
async def export_my_personal_data(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """DPDP Act 2023 Right of Access: export the authenticated user's stored personal & learning data."""
    profile_res = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = profile_res.scalar_one_or_none()
    score = await progress_service.get_score(db, current_user.id)
    progress = await progress_service.get_user_progress(db, current_user.id)
    streak = await progress_service.get_streak(db, current_user.id)
    wallet = await rewards_service.get_wallet_summary(db, current_user.id, language=current_user.preferred_language)

    return {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "legal_basis": "India Digital Personal Data Protection Act, 2023 (Right of Access)",
        "account": {
            "id": current_user.id,
            "email": current_user.email,
            "full_name": current_user.full_name,
            "role": current_user.role_name,
            "preferred_language": current_user.preferred_language,
            "is_active": current_user.is_active,
            "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
        },
        "profile": {
            "city": profile.city if profile else None,
            "state": profile.state if profile else None,
            "age_group": profile.age_group if profile else None,
        },
        "learning": {
            "overall_score": score.overall_score,
            "quiz_score": score.quiz_score,
            "simulation_score": score.simulation_score,
            "modules_completed": score.modules_completed,
            "total_points": score.total_points,
            "level": score.level,
            "streak_days": streak,
            "completed_module_ids": [p.module_id for p in progress if p.completed],
        },
        "rewards": {
            "coin_balance": wallet["balance"],
            "lifetime_earned": wallet["total_earned"],
            "transactions_count": len(wallet["transactions"]),
        },
    }


@router.delete("/me")
async def delete_my_account(
    req: DeleteAccountRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """DPDP Act 2023 Right to Erasure / Google Play Account Deletion: permanently erase user data."""
    if req.confirm_text.strip().upper() != "DELETE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please confirm by sending confirm_text='DELETE'.",
        )
    if current_user.role_name == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator accounts cannot be self-deleted through this endpoint.",
        )

    uid = current_user.id
    await auth_service.revoke_all_user_sessions(db, uid)
    await db.execute(update(AdminAuditLog).where(AdminAuditLog.admin_id == uid).values(admin_id=None))
    await db.execute(
        delete(QuizResponse).where(
            QuizResponse.attempt_id.in_(select(QuizAttempt.id).where(QuizAttempt.user_id == uid))
        )
    )
    for model in (
        UserSession,
        UserProfile,
        CyberSafetyScore,
        LearningStreak,
        UserProgress,
        QuizAttempt,
        SimulationAttempt,
        UserAchievement,
        UserRewardClaim,
        RewardTransaction,
    ):
        await db.execute(delete(model).where(model.user_id == uid))
    await db.execute(delete(User).where(User.id == uid))
    db.add(
        AdminAuditLog(
            admin_id=None,
            action="user_self_delete",
            resource_type="user",
            resource_id=uid,
            details="User invoked DPDP self-service account & data erasure.",
        )
    )
    await db.commit()
    return {
        "deleted": True,
        "message": "Your DigiKavach account and associated personal data have been permanently deleted.",
    }
