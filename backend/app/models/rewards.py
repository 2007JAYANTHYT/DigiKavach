"""Rewards models: RewardItem, UserRewardClaim, RewardTransaction."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class RewardItem(Base):
    __tablename__ = "reward_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(50), default="badge")  # badge, certificate, title
    cost_points: Mapped[int] = mapped_column(Integer, nullable=False, default=50)
    min_level: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    icon: Mapped[str] = mapped_column(String(100), default="award")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)


class UserRewardClaim(Base):
    __tablename__ = "user_reward_claims"
    __table_args__ = (Index("ix_urc_user_reward", "user_id", "reward_id", unique=True),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    reward_id: Mapped[str] = mapped_column(String(36), ForeignKey("reward_items.id", ondelete="CASCADE"))
    points_spent: Mapped[int] = mapped_column(Integer, nullable=False)
    claim_code: Mapped[str] = mapped_column(String(40), unique=True, nullable=False)
    claimed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)


class RewardTransaction(Base):
    __tablename__ = "reward_transactions"
    __table_args__ = (Index("ix_reward_tx_user_id", "user_id"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    amount: Mapped[int] = mapped_column(Integer, nullable=False)
    reason: Mapped[str] = mapped_column(String(255), nullable=False)
    source_type: Mapped[str] = mapped_column(String(50), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
