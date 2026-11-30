"""Quiz API routes: fetch questions, submit attempts, history."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.quiz import QuizAttemptRequest, QuizAttemptResponse, QuizQuestionResponse
from app.services import quiz_service

router = APIRouter(prefix="/quizzes", tags=["Quiz"])


@router.get("", response_model=List[QuizQuestionResponse])
async def list_quiz_questions(
    category_id: Optional[str] = Query(default=None),
    difficulty: Optional[str] = Query(default=None),
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    limit: int = Query(default=10, ge=1, le=100),
    randomize: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> List[QuizQuestionResponse]:
    return await quiz_service.get_questions(
        db,
        category_id=category_id,
        difficulty=difficulty,
        language=lang,
        limit=limit,
        randomize=randomize,
    )


@router.post("/attempts", response_model=QuizAttemptResponse, status_code=status.HTTP_201_CREATED)
async def submit_quiz_attempt(
    req: QuizAttemptRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> QuizAttemptResponse:
    try:
        return await quiz_service.submit_attempt(db, current_user.id, req)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.get("/history", response_model=List[QuizAttemptResponse])
async def get_quiz_history(
    limit: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[QuizAttemptResponse]:
    attempts = await quiz_service.get_user_attempts(db, current_user.id, limit=limit)
    return [
        QuizAttemptResponse(
            id=a.id,
            category_id=a.category_id,
            score=a.score,
            total_questions=a.total_questions,
            correct_answers=a.correct_answers,
            time_taken_seconds=a.time_taken_seconds,
            created_at=a.created_at,
        )
        for a in attempts
    ]
