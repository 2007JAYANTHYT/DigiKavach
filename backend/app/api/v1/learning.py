"""Learning API routes: categories, modules (multilingual), progress."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.learning import LearningModule, ScamCategory
from app.models.progress import UserProgress
from app.models.user import User
from app.schemas.learning import CategoryResponse, ModuleResponse, ProgressUpdate
from app.schemas.user import ProgressResponse
from app.services import achievement_service, learning_service, progress_service, rewards_service

router = APIRouter(prefix="/learning", tags=["Learning"])


@router.get("/categories", response_model=List[CategoryResponse])
async def list_categories(
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> List[CategoryResponse]:
    from app.database.category_module_i18n import localize_category

    result = await db.execute(
        select(ScamCategory)
        .where(ScamCategory.is_active == True)  # noqa: E712
        .order_by(ScamCategory.display_order)
    )
    categories = list(result.scalars().all())
    if lang == "en":
        return [CategoryResponse.model_validate(c) for c in categories]

    out: list[CategoryResponse] = []
    for c in categories:
        loc_name, loc_desc = localize_category(c.slug, c.name, c.description, lang)
        out.append(
            CategoryResponse(
                id=c.id,
                name=loc_name,
                slug=c.slug,
                description=loc_desc,
                icon=c.icon,
                severity=c.severity,
                display_order=c.display_order,
            )
        )
    return out


@router.get("/modules", response_model=List[ModuleResponse])
async def list_modules(
    category_id: Optional[str] = Query(default=None),
    difficulty: Optional[str] = Query(default=None),
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> List[ModuleResponse]:
    modules = await learning_service.get_modules(db, category_id=category_id, difficulty=difficulty)
    published = [m for m in modules if m.is_published]
    if lang == "en":
        return [ModuleResponse.model_validate(m) for m in published]

    out: list[ModuleResponse] = []
    for mod in published:
        full_mod = await learning_service.get_module(db, mod.id)
        if not full_mod:
            continue
        title, content = full_mod.title, full_mod.content
        for tr in full_mod.translations:
            if tr.language == lang:
                title, content = tr.title, tr.content
                break
        out.append(
            ModuleResponse(
                id=full_mod.id,
                category_id=full_mod.category_id,
                title=title,
                slug=full_mod.slug,
                content=content,
                difficulty=full_mod.difficulty,
                duration_minutes=full_mod.duration_minutes,
                display_order=full_mod.display_order,
                created_at=full_mod.created_at,
            )
        )
    return out


@router.get("/modules/{module_id}", response_model=ModuleResponse)
async def get_module_detail(
    module_id: str,
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> ModuleResponse:
    mod = await learning_service.get_module(db, module_id)
    if not mod or not mod.is_published:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learning module not found")

    title, content = mod.title, mod.content
    if lang != "en":
        for tr in mod.translations:
            if tr.language == lang:
                title, content = tr.title, tr.content
                break

    return ModuleResponse(
        id=mod.id,
        category_id=mod.category_id,
        title=title,
        slug=mod.slug,
        content=content,
        difficulty=mod.difficulty,
        duration_minutes=mod.duration_minutes,
        display_order=mod.display_order,
        created_at=mod.created_at,
    )


@router.post("/progress", response_model=ProgressResponse)
async def save_progress(
    req: ProgressUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProgressResponse:
    mod = await learning_service.get_module(db, req.module_id)
    if not mod or not mod.is_published:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learning module not found")

    prev = (
        await db.execute(
            select(UserProgress).where(
                UserProgress.user_id == current_user.id,
                UserProgress.module_id == req.module_id,
            )
        )
    ).scalar_one_or_none()
    was_completed = bool(prev and prev.completed)

    progress = await progress_service.update_progress(db, current_user.id, req)
    if progress.completed and not was_completed:
        await rewards_service.grant_coins(
            db, current_user.id, 20, f"Completed Academy Module: {mod.title[:60]}", "module"
        )
    await achievement_service.check_and_award(db, current_user.id)
    return ProgressResponse.model_validate(progress)
