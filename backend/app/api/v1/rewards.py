"""Rewards API routes: wallet balance, daily check-in bonus, and reward redemption."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.services import rewards_service

router = APIRouter(prefix="/rewards", tags=["Rewards"])


@router.get("/wallet")
async def get_wallet(
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    return await rewards_service.get_wallet_summary(db, current_user.id, language=lang)


@router.post("/daily-bonus")
async def claim_daily_bonus(
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    try:
        return await rewards_service.claim_daily_bonus(db, current_user.id, language=lang)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/redeem/{reward_id}")
async def redeem_reward(
    reward_id: str,
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    try:
        return await rewards_service.redeem_reward(db, current_user.id, reward_id, language=lang)
    except LookupError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))
