"""Learning content schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class CategoryResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    severity: str
    display_order: int

    model_config = {"from_attributes": True}


class ModuleResponse(BaseModel):
    id: str
    category_id: str
    title: str
    slug: str
    content: str
    difficulty: str
    duration_minutes: int
    display_order: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ProgressUpdate(BaseModel):
    module_id: str
    progress_percent: float = Field(ge=0, le=100)
    completed: bool = False
