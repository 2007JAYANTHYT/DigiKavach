"""Admin schemas."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class UserAdminResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class AnalyticsResponse(BaseModel):
    total_users: int
    active_users: int
    total_quiz_attempts: int
    total_simulation_attempts: int
    avg_quiz_score: float
    categories_count: int
    modules_count: int


class AuditLogResponse(BaseModel):
    id: str
    admin_id: Optional[str] = None
    action: str
    resource_type: str
    resource_id: Optional[str] = None
    details: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ContentManageRequest(BaseModel):
    action: str  # "create", "update", "delete"
    resource_type: str  # "category", "module", "question", "scenario"
    data: dict
