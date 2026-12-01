"""Rewards service: Kavach Coins ledger, daily check-in bonus, and reward redemption."""

from __future__ import annotations

import secrets
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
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


async def claim_daily_bonus(db: AsyncSession, user_id: str, language: str = "en") -> dict:
    from app.database.features_i18n import REWARD_ERRORS_I18N

    # Acquire row lock on user score row in transactional backends (e.g., Postgres) to block TOCTOU double-claims
    await db.execute(
        select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id).with_for_update()
    )
    if not await can_claim_daily_bonus(db, user_id):
        msg = REWARD_ERRORS_I18N["daily_already_claimed"].get(
            language, REWARD_ERRORS_I18N["daily_already_claimed"]["en"]
        )
        raise ValueError(msg)
    tx = await grant_coins(db, user_id, 15, "Daily Cyber Safety Check-In Bonus", "daily_bonus")
    balance = await get_wallet_balance(db, user_id)
    return {"awarded": tx.amount, "balance": balance, "transaction_id": tx.id}


async def get_wallet_summary(db: AsyncSession, user_id: str, language: str = "en") -> dict:
    from app.database.features_i18n import localize_reward_item, localize_reward_tx_reason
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
                "title": localize_reward_item(item.slug, item.title, item.description, item.category, language)[0],
                "description": localize_reward_item(item.slug, item.title, item.description, item.category, language)[1],
                "category": item.category,
                "category_label": localize_reward_item(item.slug, item.title, item.description, item.category, language)[2],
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
                "reason": localize_reward_tx_reason(t.reason, language),
                "source_type": t.source_type,
                "created_at": t.created_at,
            }
            for t in tx_rows
        ],
    }


async def redeem_reward(db: AsyncSession, user_id: str, reward_id: str, language: str = "en") -> dict:
    from app.database.features_i18n import REWARD_ERRORS_I18N, localize_reward_item

    item = (
        await db.execute(
            select(RewardItem).where(RewardItem.id == reward_id, RewardItem.is_active == True)  # noqa: E712
        )
    ).scalar_one_or_none()
    if not item:
        raise LookupError(REWARD_ERRORS_I18N["not_found"].get(language, "Reward item not found"))

    score_row = (
        await db.execute(
            select(CyberSafetyScore).where(CyberSafetyScore.user_id == user_id).with_for_update()
        )
    ).scalar_one_or_none()

    existing = (
        await db.execute(
            select(UserRewardClaim).where(
                UserRewardClaim.user_id == user_id,
                UserRewardClaim.reward_id == reward_id,
            )
        )
    ).scalar_one_or_none()
    if existing:
        raise ValueError(REWARD_ERRORS_I18N["already_unlocked"].get(language, "You have already unlocked this reward"))

    level = score_row.level if score_row else 1
    if level < item.min_level:
        if language == "te":
            raise ValueError(f"ఈ రివార్డు కోసం లెవల్ {item.min_level} అవసరం (ప్రస్తుతం లెవల్ {level})")
        if language == "hi":
            raise ValueError(f"इसे अनलॉक करने के लिए लेवल {item.min_level} आवश्यक है (वर्तमान लेवल {level})")
        if language == "kn":
            raise ValueError(f"ಇದನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಲು ಹಂತ {item.min_level} ಅಗತ್ಯವಿದೆ (ಪ್ರಸ್ತುತ ಹಂತ {level})")
        raise ValueError(f"Level {item.min_level} required to unlock this reward (currently Level {level})")

    balance = await get_wallet_balance(db, user_id)
    if balance < item.cost_points:
        if language == "te":
            raise ValueError(f"సరిపోను కవచ్ కాయిన్లు లేవు ({balance} ఉన్నాయి, {item.cost_points} అవసరం)")
        if language == "hi":
            raise ValueError(f"पर्याप्त कवच कॉइन नहीं हैं ({balance} उपलब्ध, {item.cost_points} आवश्यक)")
        if language == "kn":
            raise ValueError(f"ಸಾಕಷ್ಟು ಕವಚ್ ನಾಣ್ಯಗಳಿಲ್ಲ ({balance} ಲಭ್ಯ, {item.cost_points} ಅಗತ್ಯ)")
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
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise ValueError(REWARD_ERRORS_I18N["already_unlocked"].get(language, "You have already unlocked this reward"))
    await db.refresh(claim)

    new_balance = await get_wallet_balance(db, user_id)
    loc_title, _, _ = localize_reward_item(item.slug, item.title, item.description, item.category, language)
    return {
        "reward_id": item.id,
        "title": loc_title,
        "category": item.category,
        "claim_code": claim.claim_code,
        "points_spent": claim.points_spent,
        "balance": new_balance,
        "claimed_at": claim.claimed_at,
    }
