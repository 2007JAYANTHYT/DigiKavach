"""AI Scam Message Analyzer API routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.analyzer import (
    AnalyzeRequest,
    AnalyzeResponse,
    ChatRequest,
    ChatResponse,
    LinkCheckRequest,
    LinkCheckResponse,
)
from app.services import analyzer_service, link_detector_service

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


@router.post("/chat", response_model=ChatResponse)
async def cyber_assistant_chat(
    req: ChatRequest,
    _current_user: User = Depends(get_current_user),
) -> ChatResponse:
    """Answer user cybersecurity & DigiKavach questions via PII-redacted NVIDIA NIM API."""
    return await analyzer_service.chat_with_cyber_assistant(req)


@router.post("/check-link", response_model=LinkCheckResponse)
async def check_suspicious_link(
    req: LinkCheckRequest,
    _current_user: User = Depends(get_current_user),
) -> LinkCheckResponse:
    """Statically inspect a URL for phishing indicators without fetching it (SSRF-safe)."""
    return await link_detector_service.check_phishing_link(req)
