"""Rewards service: Kavach Coins ledger, daily check-in bonus, and reward redemption."""

from __future__ import annotations

import secrets
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.progress import CyberSafetyScore
from app.models.rewards import RewardItem, RewardTransaction, UserRewardClaim


async def grant_coins(
    db: AsyncSession,
    user_id: str,
    amount: int,
    reason: str,
    source_type: str,
) -> RewardTransaction:
    """Credit positive Kavach Coins to a user's ledger."""
    if amount <= 0:
        raise ValueError("Reward grant amount must be positive")
    tx = RewardTransaction(
        user_id=user_id,
        amount=amount,
        reason=reason,
        source_type=source_type,
    )
    db.add(tx)
    await db.commit()
    await db.refresh(tx)
    return tx


async def get_wallet_balance(db: AsyncSession, user_id: str) -> int:
    total = (
        await db.execute(
            select(func.coalesce(func.sum(RewardTransaction.amount), 0)).where(
                RewardTransaction.user_id == user_id
            )
        )
    ).scalar_one()
    return int(total or 0)


async def can_claim_daily_bonus(db: AsyncSession, user_id: str) -> bool:
    today = datetime.now(timezone.utc).date()
    res = await db.execute(
        select(RewardTransaction)
        .where(
            RewardTransaction.user_id == user_id,
            RewardTransaction.source_type == "daily_bonus",
        )
        .order_by(RewardTransaction.created_at.desc())
        .limit(1)
    )
    latest = res.scalar_one_or_none()
    if not latest or not latest.created_at:
        return True
    return latest.created_at.date() < today


async def claim_daily_bonus(db: AsyncSession, user_id: str) -> dict:
    if not await can_claim_daily_bonus(db, user_id):
        raise ValueError("Daily bonus already claimed today. Come back tomorrow!")
    tx = await grant_coins(db, user_id, 15, "Daily Cyber Safety Check-In Bonus", "daily_bonus")
    balance = await get_wallet_balance(db, user_id)
    return {"awarded": tx.amount, "balance": balance, "transaction_id": tx.id}


async def get_wallet_summary(db: AsyncSession, user_id: str) -> dict:
    balance = await get_wallet_balance(db, user_id)

    earned = (
        await db.execute(
            select(func.coalesce(func.sum(RewardTransaction.amount), 0)).where(
                RewardTransaction.user_id == user_id,
                RewardTransaction.amount > 0,
            )
        )
    ).scalar_one()

    spent = (
        await db.execute(
            select(func.coalesce(func.sum(RewardTransaction.amount), 0)).where(
                RewardTransaction.user_id == user_id,
                RewardTransaction.amount < 0,
            )
        )
    ).scalar_one()

    tx_rows = (
        await db.execute(
            select(RewardTransaction)
            .where(RewardTransaction.user_id == user_id)
            .order_by(RewardTransaction.created_at.desc())
            .limit(25)
        )
    ).scalars().all()

    items = (
        await db.execute(
            select(RewardItem)
            .where(RewardItem.is_active == True)  # noqa: E712
            .order_by(RewardItem.cost_points.asc())
        )
    ).scalars().all()

    claim_rows = (
        await db.execute(select(UserRewardClaim).where(UserRewardClaim.user_id == user_id))
    ).scalars().all()
    claim_map = {c.reward_id: c for c in claim_rows}

    score_row = (
        await db.execute(select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id))
    ).scalar_one_or_none()
    user_level = score_row.level if score_row else 1

    daily_available = await can_claim_daily_bonus(db, user_id)

    return {
        "balance": balance,
        "total_earned": int(earned or 0),
        "total_spent": abs(int(spent or 0)),
        "user_level": user_level,
        "daily_bonus_available": daily_available,
        "catalog": [
            {
                "id": item.id,
                "slug": item.slug,
                "title": item.title,
                "description": item.description,
                "category": item.category,
                "cost_points": item.cost_points,
                "min_level": item.min_level,
                "icon": item.icon,
                "claimed": item.id in claim_map,
                "claim_code": claim_map[item.id].claim_code if item.id in claim_map else None,
                "claimed_at": claim_map[item.id].claimed_at if item.id in claim_map else None,
            }
            for item in items
        ],
        "transactions": [
            {
                "id": t.id,
                "amount": t.amount,
                "reason": t.reason,
                "source_type": t.source_type,
                "created_at": t.created_at,
            }
            for t in tx_rows
        ],
    }


async def redeem_reward(db: AsyncSession, user_id: str, reward_id: str) -> dict:
    item = (
        await db.execute(
            select(RewardItem).where(RewardItem.id == reward_id, RewardItem.is_active == True)  # noqa: E712
        )
    ).scalar_one_or_none()
    if not item:
        raise LookupError("Reward item not found")

    existing = (
        await db.execute(
            select(UserRewardClaim).where(
                UserRewardClaim.user_id == user_id,
                UserRewardClaim.reward_id == reward_id,
            )
        )
    ).scalar_one_or_none()
    if existing:
        raise ValueError("You have already unlocked this reward")

    score_row = (
        await db.execute(select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id))
    ).scalar_one_or_none()
    level = score_row.level if score_row else 1
    if level < item.min_level:
        raise ValueError(f"Level {item.min_level} required to unlock this reward (currently Level {level})")

    balance = await get_wallet_balance(db, user_id)
    if balance < item.cost_points:
        raise ValueError(f"Insufficient Kavach Coins ({balance} available, {item.cost_points} required)")

    prefix = "DK-CERT" if item.category == "certificate" else "DK-RWD"
    claim_code = f"{prefix}-{secrets.token_hex(3).upper()}"

    claim = UserRewardClaim(
        user_id=user_id,
        reward_id=item.id,
        points_spent=item.cost_points,
        claim_code=claim_code,
    )
    tx = RewardTransaction(
        user_id=user_id,
        amount=-item.cost_points,
        reason=f"Redeemed: {item.title}",
        source_type="redeem",
    )
    db.add(claim)
    db.add(tx)
    await db.commit()
    await db.refresh(claim)

    new_balance = await get_wallet_balance(db, user_id)
    return {
        "reward_id": item.id,
        "title": item.title,
        "category": item.category,
        "claim_code": claim.claim_code,
        "points_spent": claim.points_spent,
        "balance": new_balance,
        "claimed_at": claim.claimed_at,
    }
