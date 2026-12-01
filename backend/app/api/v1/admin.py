"""Admin API routes: real database analytics, user management, content CRUD, audit logs."""

from __future__ import annotations

import json
import re
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_admin_user, get_db
from app.models.admin import AdminAuditLog
from app.models.learning import LearningModule, ScamCategory
from app.models.quiz import QuizAttempt, QuizOption, QuizQuestion
from app.models.simulation import SimulationAttempt, SimulationScenario
from app.models.user import User
from app.schemas.admin import AnalyticsResponse, AuditLogResponse, ContentManageRequest, UserAdminResponse
from app.services import auth_service

router = APIRouter(prefix="/admin", tags=["Admin"])


class UserStatusUpdate(BaseModel):
    is_active: Optional[bool] = None
    role: Optional[str] = Field(default=None, pattern="^(student|senior|general|admin)$")


def _parse_int(val: object, field: str, default: int, min_v: int = 0, max_v: int = 10000) -> int:
    if val is None:
        return default
    if isinstance(val, bool):
        raise HTTPException(status_code=400, detail=f"Invalid integer for {field}")
    try:
        parsed = int(val)  # type: ignore[arg-type]
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail=f"Invalid integer for {field}")
    if parsed < min_v or parsed > max_v:
        raise HTTPException(status_code=400, detail=f"{field} must be between {min_v} and {max_v}")
    return parsed


def _parse_str(val: object, field: str, default: str = "", max_len: int = 20000) -> str:
    if val is None:
        return default
    text = str(val).strip()
    if len(text) > max_len:
        raise HTTPException(status_code=400, detail=f"{field} exceeds maximum length ({max_len})")
    return text


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "item"


async def _write_audit_log(
    db: AsyncSession,
    admin_id: str,
    action: str,
    resource_type: str,
    resource_id: Optional[str],
    details: dict,
    request: Request,
) -> None:
    log = AdminAuditLog(
        admin_id=admin_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=json.dumps(details),
        ip_address=request.client.host if request.client else None,
    )
    db.add(log)
    await db.commit()


@router.get("/analytics", response_model=AnalyticsResponse)
async def get_analytics(
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_admin_user),
) -> AnalyticsResponse:
    total_users = (await db.execute(select(func.count(User.id)))).scalar_one()
    active_users = (
        await db.execute(select(func.count(User.id)).where(User.is_active == True))  # noqa: E712
    ).scalar_one()
    total_quiz_attempts = (await db.execute(select(func.count(QuizAttempt.id)))).scalar_one()
    total_simulation_attempts = (await db.execute(select(func.count(SimulationAttempt.id)))).scalar_one()
    avg_quiz = (await db.execute(select(func.avg(QuizAttempt.score)))).scalar_one() or 0.0
    categories_count = (
        await db.execute(select(func.count(ScamCategory.id)).where(ScamCategory.is_active == True))  # noqa: E712
    ).scalar_one()
    modules_count = (
        await db.execute(select(func.count(LearningModule.id)).where(LearningModule.is_published == True))  # noqa: E712
    ).scalar_one()

    return AnalyticsResponse(
        total_users=total_users,
        active_users=active_users,
        total_quiz_attempts=total_quiz_attempts,
        total_simulation_attempts=total_simulation_attempts,
        avg_quiz_score=round(float(avg_quiz), 2),
        categories_count=categories_count,
        modules_count=modules_count,
    )


@router.get("/users", response_model=List[UserAdminResponse])
async def list_users(
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_admin_user),
) -> List[UserAdminResponse]:
    result = await db.execute(
        select(User).order_by(User.created_at.desc()).offset(offset).limit(limit)
    )
    users = result.scalars().all()
    return [
        UserAdminResponse(
            id=u.id,
            email=u.email,
            full_name=u.full_name,
            role=u.role_name,
            is_active=u.is_active,
            created_at=u.created_at,
        )
        for u in users
    ]


@router.patch("/users/{user_id}", response_model=UserAdminResponse)
async def update_user(
    user_id: str,
    req: UserStatusUpdate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user),
) -> UserAdminResponse:
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    changes: dict = {}
    if req.is_active is not None:
        if user.id == admin.id and not req.is_active:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot deactivate yourself")
        user.is_active = req.is_active
        changes["is_active"] = req.is_active

    if req.role is not None:
        if req.role not in {"student", "senior", "general", "admin"}:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role")
        user.role_name = req.role
        changes["role"] = req.role

    await db.commit()
    if req.is_active is False:
        await auth_service.revoke_all_user_sessions(db, user.id)
    await db.refresh(user)
    await _write_audit_log(db, admin.id, "update_user", "user", user.id, changes, request)

    return UserAdminResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role_name,
        is_active=user.is_active,
        created_at=user.created_at,
    )


@router.post("/content", status_code=status.HTTP_201_CREATED)
async def create_content(
    req: ContentManageRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user),
) -> dict:
    data = req.data
    rtype = req.resource_type
    created_id: str

    if rtype == "category":
        name = _parse_str(data.get("name"), "name", max_len=100)
        if not name:
            raise HTTPException(status_code=400, detail="Category name is required")
        severity = _parse_str(data.get("severity"), "severity", default="medium", max_len=20)
        if severity not in {"low", "medium", "high", "critical"}:
            raise HTTPException(status_code=400, detail="Invalid severity")
        cat = ScamCategory(
            name=name,
            slug=_slugify(str(data.get("slug") or name))[:100],
            description=_parse_str(data.get("description"), "description", max_len=2000) or None,
            icon=_parse_str(data.get("icon"), "icon", default="shield", max_len=50),
            severity=severity,
            display_order=_parse_int(data.get("display_order"), "display_order", 0),
        )
        db.add(cat)
        await db.commit()
        await db.refresh(cat)
        created_id = cat.id
    elif rtype == "module":
        title = _parse_str(data.get("title"), "title", max_len=255)
        category_id = _parse_str(data.get("category_id"), "category_id", max_len=36)
        if not title or not category_id:
            raise HTTPException(status_code=400, detail="title and category_id are required")
        difficulty = _parse_str(data.get("difficulty"), "difficulty", default="beginner", max_len=20)
        if difficulty not in {"beginner", "intermediate", "advanced"}:
            raise HTTPException(status_code=400, detail="Invalid difficulty")
        mod = LearningModule(
            category_id=category_id,
            title=title,
            slug=_slugify(str(data.get("slug") or title))[:255],
            content=_parse_str(data.get("content"), "content", max_len=50000),
            difficulty=difficulty,
            duration_minutes=_parse_int(data.get("duration_minutes"), "duration_minutes", 10, min_v=1, max_v=300),
            display_order=_parse_int(data.get("display_order"), "display_order", 0),
            is_published=bool(data.get("is_published", True)),
        )
        db.add(mod)
        await db.commit()
        await db.refresh(mod)
        created_id = mod.id
    elif rtype == "question":
        q_text = _parse_str(data.get("question_text"), "question_text", max_len=2000)
        category_id = _parse_str(data.get("category_id"), "category_id", max_len=36)
        options = data.get("options", [])
        if not q_text or not category_id or not isinstance(options, list) or len(options) < 2 or not all(isinstance(o, dict) for o in options):
            raise HTTPException(status_code=400, detail="question_text, category_id, and >=2 option objects are required")
        q = QuizQuestion(
            category_id=category_id,
            question_text=q_text,
            explanation=_parse_str(data.get("explanation"), "explanation", max_len=4000) or None,
            difficulty=_parse_str(data.get("difficulty"), "difficulty", default="beginner", max_len=20),
            points=_parse_int(data.get("points"), "points", 10, min_v=1, max_v=100),
        )
        db.add(q)
        await db.flush()
        for idx, opt in enumerate(options):
            db.add(
                QuizOption(
                    question_id=q.id,
                    option_text=_parse_str(opt.get("option_text"), "option_text", max_len=500),
                    is_correct=bool(opt.get("is_correct", False)),
                    display_order=idx,
                )
            )
        await db.commit()
        created_id = q.id
    elif rtype == "scenario":
        title = _parse_str(data.get("title"), "title", max_len=255)
        category_id = _parse_str(data.get("category_id"), "category_id", max_len=36)
        if not title or not category_id:
            raise HTTPException(status_code=400, detail="title and category_id are required")
        raw_sc_data = data.get("scenario_data", {})
        if not isinstance(raw_sc_data, (dict, list)):
            raise HTTPException(status_code=400, detail="scenario_data must be a JSON object or array")
        sc = SimulationScenario(
            category_id=category_id,
            title=title,
            description=_parse_str(data.get("description"), "description", max_len=4000),
            scenario_data=json.dumps(raw_sc_data),
            difficulty=_parse_str(data.get("difficulty"), "difficulty", default="beginner", max_len=20),
            points=_parse_int(data.get("points"), "points", 20, min_v=1, max_v=200),
        )
        db.add(sc)
        await db.commit()
        await db.refresh(sc)
        created_id = sc.id
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported resource_type: {rtype}")

    await _write_audit_log(db, admin.id, "create", rtype, created_id, {"title_or_name": data.get("title") or data.get("name")}, request)
    return {"id": created_id, "resource_type": rtype, "status": "created"}


@router.patch("/content/{resource_id}")
async def update_content(
    resource_id: str,
    req: ContentManageRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user),
) -> dict:
    rtype = req.resource_type
    data = req.data
    model_map = {
        "category": ScamCategory,
        "module": LearningModule,
        "question": QuizQuestion,
        "scenario": SimulationScenario,
    }
    model_cls = model_map.get(rtype)
    if not model_cls:
        raise HTTPException(status_code=400, detail=f"Unsupported resource_type: {rtype}")

    result = await db.execute(select(model_cls).where(model_cls.id == resource_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status_code=404, detail=f"{rtype} not found")

    allowed_fields = {
        "category": {"name", "description", "icon", "severity", "display_order", "is_active"},
        "module": {"title", "content", "difficulty", "duration_minutes", "display_order", "is_published"},
        "question": {"question_text", "explanation", "difficulty", "points", "is_active"},
        "scenario": {"title", "description", "difficulty", "points", "is_active"},
    }[rtype]
    int_fields = {"display_order", "duration_minutes", "points"}
    bool_fields = {"is_active", "is_published"}

    updated: dict = {}
    for k, v in data.items():
        if k not in allowed_fields:
            continue
        if k in bool_fields:
            if not isinstance(v, bool):
                raise HTTPException(status_code=400, detail=f"{k} must be a boolean")
            val = v
        elif k in int_fields:
            val = _parse_int(v, k, 0)
        else:
            val = _parse_str(v, k, max_len=50000 if k == "content" else 2000)
        setattr(obj, k, val)
        updated[k] = val

    await db.commit()
    await _write_audit_log(db, admin.id, "update", rtype, resource_id, updated, request)
    return {"id": resource_id, "resource_type": rtype, "status": "updated"}


@router.delete("/content/{resource_id}")
async def delete_content(
    resource_id: str,
    resource_type: str = Query(..., pattern="^(category|module|question|scenario)$"),
    request: Request = None,  # type: ignore[assignment]
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_admin_user),
) -> dict:
    model_map = {
        "category": (ScamCategory, "is_active"),
        "module": (LearningModule, "is_published"),
        "question": (QuizQuestion, "is_active"),
        "scenario": (SimulationScenario, "is_active"),
    }
    model_cls, flag_attr = model_map[resource_type]
    result = await db.execute(select(model_cls).where(model_cls.id == resource_id))
    obj = result.scalar_one_or_none()
    if not obj:
        raise HTTPException(status_code=404, detail=f"{resource_type} not found")

    setattr(obj, flag_attr, False)
    await db.commit()
    await _write_audit_log(db, admin.id, "soft_delete", resource_type, resource_id, {flag_attr: False}, request)
    return {"id": resource_id, "resource_type": resource_type, "status": "deactivated"}


@router.get("/audit-logs", response_model=List[AuditLogResponse])
async def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    _admin: User = Depends(get_admin_user),
) -> List[AuditLogResponse]:
    result = await db.execute(
        select(AdminAuditLog).order_by(AdminAuditLog.created_at.desc()).limit(limit)
    )
    return [AuditLogResponse.model_validate(log) for log in result.scalars().all()]
