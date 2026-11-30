"""Simulation models: SimulationScenario, SimulationTranslation, SimulationAttempt."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class SimulationScenario(Base):
    __tablename__ = "simulation_scenarios"
    __table_args__ = (Index("ix_sim_scenarios_category_id", "category_id"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    category_id: Mapped[str] = mapped_column(String(36), ForeignKey("scam_categories.id", ondelete="CASCADE"))
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    scenario_data: Mapped[str] = mapped_column(Text, nullable=False)  # JSON encoded
    difficulty: Mapped[str] = mapped_column(String(20), default="beginner")
    points: Mapped[int] = mapped_column(Integer, default=20)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    translations: Mapped[list["SimulationTranslation"]] = relationship(back_populates="scenario", cascade="all, delete-orphan")


class SimulationTranslation(Base):
    __tablename__ = "simulation_translations"
    __table_args__ = (Index("ix_sim_trans_scenario_lang", "scenario_id", "language", unique=True),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    scenario_id: Mapped[str] = mapped_column(String(36), ForeignKey("simulation_scenarios.id", ondelete="CASCADE"))
    language: Mapped[str] = mapped_column(String(10), nullable=False)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    scenario_data: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    scenario: Mapped["SimulationScenario"] = relationship(back_populates="translations")


class SimulationAttempt(Base):
    __tablename__ = "simulation_attempts"
    __table_args__ = (Index("ix_sim_attempts_user_id", "user_id"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"))
    scenario_id: Mapped[str] = mapped_column(String(36), ForeignKey("simulation_scenarios.id", ondelete="CASCADE"))
    user_action: Mapped[str] = mapped_column(String(50), nullable=False)  # "reported", "ignored", "fell_for_it"
    is_correct: Mapped[bool] = mapped_column(Boolean, default=False)
    score: Mapped[float] = mapped_column(Float, default=0.0)
    time_taken_seconds: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)
