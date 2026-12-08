"""Learning content service: categories, modules."""

from __future__ import annotations

from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.learning import LearningModule, ScamCategory


async def get_categories(db: AsyncSession) -> List[ScamCategory]:
    result = await db.execute(
        select(ScamCategory).order_by(ScamCategory.display_order)
    )
    return list(result.scalars().all())


async def get_category(db: AsyncSession, category_id: str) -> Optional[ScamCategory]:
    result = await db.execute(select(ScamCategory).where(ScamCategory.id == category_id))
    return result.scalar_one_or_none()


async def get_modules(
    db: AsyncSession,
    category_id: Optional[str] = None,
    difficulty: Optional[str] = None,
) -> List[LearningModule]:
    stmt = select(LearningModule).options(selectinload(LearningModule.translations))
    if category_id:
        stmt = stmt.where(LearningModule.category_id == category_id)
    if difficulty:
        stmt = stmt.where(LearningModule.difficulty == difficulty)
    stmt = stmt.order_by(LearningModule.display_order)
    result = await db.execute(stmt)
    return list(result.scalars().all())


async def get_module(db: AsyncSession, module_id: str) -> Optional[LearningModule]:
    result = await db.execute(
        select(LearningModule)
        .where(LearningModule.id == module_id)
        .options(selectinload(LearningModule.translations))
    )
    return result.scalar_one_or_none()
