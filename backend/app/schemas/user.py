"""User profile and score schemas."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator

from app.core.url_guard import validate_safe_https_url


class ProfileResponse(BaseModel):
    id: str
    user_id: str
    phone: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    age_group: Optional[str] = None
    avatar_url: Optional[str] = None

    model_config = {"from_attributes": True}


class ProfileUpdate(BaseModel):
    phone: Optional[str] = Field(default=None, max_length=20, pattern=r"^[+\d\s()-]{6,20}$")
    city: Optional[str] = Field(default=None, max_length=100)
    state: Optional[str] = Field(default=None, max_length=100)
    age_group: Optional[str] = Field(default=None, max_length=20)
    avatar_url: Optional[str] = Field(default=None, max_length=500)

    @field_validator("avatar_url")
    @classmethod
    def check_avatar_url(cls, v: Optional[str]) -> Optional[str]:
        if v is None or not v.strip():
            return None
        return validate_safe_https_url(v)


class ScoreResponse(BaseModel):
    overall_score: float
    quiz_score: float
    simulation_score: float
    modules_completed: int
    total_points: int
    level: int

    model_config = {"from_attributes": True}


class ProgressResponse(BaseModel):
    module_id: str
    completed: bool
    progress_percent: float
    last_accessed_at: datetime

    model_config = {"from_attributes": True}


class AchievementResponse(BaseModel):
    id: str
    name: str
    description: str
    icon: Optional[str] = None
    points: int
    earned_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UserDashboardResponse(BaseModel):
    score: ScoreResponse
    progress: List[ProgressResponse] = []
    achievements: List[AchievementResponse] = []
    streak: int = 0
