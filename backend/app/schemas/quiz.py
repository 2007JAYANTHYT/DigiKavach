"""Quiz schemas."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class QuizOptionResponse(BaseModel):
    id: str
    option_text: str
    display_order: int

    model_config = {"from_attributes": True}


class QuizQuestionResponse(BaseModel):
    id: str
    category_id: str
    question_text: str
    difficulty: str
    points: int
    options: List[QuizOptionResponse] = []

    model_config = {"from_attributes": True}


class QuizResponseItem(BaseModel):
    question_id: str
    selected_option_id: str


class QuizAttemptRequest(BaseModel):
    category_id: Optional[str] = None
    responses: List[QuizResponseItem] = Field(min_length=1)
    time_taken_seconds: int = Field(default=0, ge=0)
    language: str = Field(default="en", pattern="^(en|te|hi|kn)$")


class QuizFeedbackItem(BaseModel):
    question_id: str
    selected_option_id: str
    correct_option_id: Optional[str] = None
    is_correct: bool
    explanation: Optional[str] = None


class QuizAttemptResponse(BaseModel):
    id: str
    category_id: Optional[str] = None
    score: float
    total_questions: int
    correct_answers: int
    time_taken_seconds: int
    created_at: datetime
    feedback: List[QuizFeedbackItem] = []

    model_config = {"from_attributes": True}
