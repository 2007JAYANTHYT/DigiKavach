"""Quiz service: fetch questions with translations, submit attempts, update score."""

from __future__ import annotations

from typing import List, Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.quiz import QuizAttempt, QuizOption, QuizQuestion, QuizResponse
from app.schemas.quiz import QuizAttemptRequest, QuizAttemptResponse, QuizFeedbackItem, QuizQuestionResponse, QuizOptionResponse
from app.services import achievement_service, progress_service, rewards_service


async def get_questions(
    db: AsyncSession,
    category_id: Optional[str] = None,
    difficulty: Optional[str] = None,
    language: str = "en",
    limit: int = 10,
    randomize: bool = False,
) -> List[QuizQuestionResponse]:
    stmt = (
        select(QuizQuestion)
        .where(QuizQuestion.is_active == True)  # noqa: E712
        .options(
            selectinload(QuizQuestion.options),
            selectinload(QuizQuestion.translations),
        )
    )
    if category_id:
        stmt = stmt.where(QuizQuestion.category_id == category_id)
    if difficulty:
        stmt = stmt.where(QuizQuestion.difficulty == difficulty)
    if randomize:
        stmt = stmt.order_by(func.random())
    stmt = stmt.limit(limit)
    result = await db.execute(stmt)
    questions = list(result.scalars().unique().all())

    out: list[QuizQuestionResponse] = []
    from app.database.quiz_i18n import localize_quiz_question

    for q in questions:
        sorted_opts = sorted(q.options, key=lambda o: o.display_order)
        en_opts = [o.option_text for o in sorted_opts]
        q_text, _exp, loc_opts = localize_quiz_question(q.question_text, q.explanation, en_opts, language)
        if language != "en" and q_text == q.question_text:
            for tr in q.translations:
                if tr.language == language:
                    q_text = tr.question_text
                    break
        out.append(
            QuizQuestionResponse(
                id=q.id,
                category_id=q.category_id,
                question_text=q_text,
                difficulty=q.difficulty,
                points=q.points,
                options=[
                    QuizOptionResponse(
                        id=o.id,
                        option_text=loc_opts[idx] if idx < len(loc_opts) else o.option_text,
                        display_order=o.display_order,
                    )
                    for idx, o in enumerate(sorted_opts)
                ],
            )
        )
    return out


async def submit_attempt(
    db: AsyncSession,
    user_id: str,
    req: QuizAttemptRequest,
) -> QuizAttemptResponse:
    from app.database.quiz_i18n import localize_quiz_question

    correct = 0
    total = len(req.responses)
    if total > 100:
        raise ValueError("Too many quiz responses in a single attempt")

    seen_question_ids: set[str] = set()
    response_models: list[QuizResponse] = []
    feedback: list[QuizFeedbackItem] = []

    for item in req.responses:
        if item.question_id in seen_question_ids:
            raise ValueError(f"Duplicate question response: {item.question_id}")
        seen_question_ids.add(item.question_id)

        q_result = await db.execute(
            select(QuizQuestion)
            .where(QuizQuestion.id == item.question_id, QuizQuestion.is_active == True)  # noqa: E712
            .options(selectinload(QuizQuestion.options))
        )
        question = q_result.scalar_one_or_none()
        if not question:
            raise ValueError(f"Question not found: {item.question_id}")

        option_map = {opt.id: opt for opt in question.options}
        selected_opt = option_map.get(item.selected_option_id)
        if not selected_opt:
            raise ValueError(f"Option {item.selected_option_id} does not belong to question {item.question_id}")

        correct_opt = next((opt for opt in question.options if opt.is_correct), None)
        is_correct = bool(selected_opt.is_correct)
        if is_correct:
            correct += 1

        response_models.append(
            QuizResponse(
                question_id=item.question_id,
                selected_option_id=item.selected_option_id,
                is_correct=is_correct,
            )
        )
        feedback.append(
            QuizFeedbackItem(
                question_id=item.question_id,
                selected_option_id=item.selected_option_id,
                correct_option_id=correct_opt.id if correct_opt else None,
                is_correct=is_correct,
                explanation=localize_quiz_question(
                    question.question_text,
                    question.explanation,
                    [],
                    req.language,
                )[1],
            )
        )

    score = round((correct / total * 100), 2) if total > 0 else 0.0

    attempt = QuizAttempt(
        user_id=user_id,
        category_id=req.category_id,
        score=score,
        total_questions=total,
        correct_answers=correct,
        time_taken_seconds=req.time_taken_seconds,
    )
    db.add(attempt)
    await db.flush()

    for resp in response_models:
        resp.attempt_id = attempt.id
        db.add(resp)

    await db.commit()
    await db.refresh(attempt)

    await progress_service._update_streak(db, user_id)
    await progress_service.recalculate_score(db, user_id)
    earned_coins = 30 if score >= 80 else (15 if correct > 0 else 5)
    await rewards_service.grant_coins(
        db, user_id, earned_coins, f"Completed Quiz ({correct}/{total} correct)", "quiz"
    )
    await achievement_service.check_and_award(db, user_id)

    return QuizAttemptResponse(
        id=attempt.id,
        category_id=attempt.category_id,
        score=attempt.score,
        total_questions=attempt.total_questions,
        correct_answers=attempt.correct_answers,
        time_taken_seconds=attempt.time_taken_seconds,
        created_at=attempt.created_at,
        feedback=feedback,
    )


async def get_user_attempts(
    db: AsyncSession,
    user_id: str,
    limit: int = 20,
) -> List[QuizAttempt]:
    result = await db.execute(
        select(QuizAttempt)
        .where(QuizAttempt.user_id == user_id)
        .order_by(QuizAttempt.created_at.desc())
        .limit(limit)
    )
    return list(result.scalars().all())
