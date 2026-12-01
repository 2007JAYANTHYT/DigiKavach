"""Simulation schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class SimulationResponse(BaseModel):
    id: str
    category_id: str
    title: str
    description: str
    scenario_data: str
    difficulty: str
    points: int

    model_config = {"from_attributes": True}


class SimulationAttemptRequest(BaseModel):
    scenario_id: str = Field(min_length=1, max_length=64)
    user_action: str = Field(pattern="^(reported|ignored|fell_for_it)$")
    time_taken_seconds: int = Field(default=0, ge=0, le=86400)


class SimulationAttemptResponse(BaseModel):
    id: str
    scenario_id: str
    user_action: str
    is_correct: bool
    score: float
    time_taken_seconds: int
    created_at: datetime

    model_config = {"from_attributes": True}
