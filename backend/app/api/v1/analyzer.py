"""AI Scam Message Analyzer API routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.analyzer import AnalyzeRequest, AnalyzeResponse
from app.services import analyzer_service

router = APIRouter(prefix="/analyzer", tags=["AI Analyzer"])


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_suspicious_message(
    req: AnalyzeRequest,
    _current_user: User = Depends(get_current_user),
) -> AnalyzeResponse:
    """Analyze a suspicious message via rule engine and optional consent-gated Cloud AI.

    Submitted messages are processed transiently and never stored or logged.
    """
    return await analyzer_service.analyze_message(req)
