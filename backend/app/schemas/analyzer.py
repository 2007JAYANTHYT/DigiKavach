"""Analyzer schemas."""

from __future__ import annotations

from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    UNKNOWN = "unknown"


class AnalyzeRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)
    context: Optional[str] = Field(default=None, max_length=500)
    consent_external_ai: bool = Field(
        default=False,
        description="Explicit user consent before transmitting redacted content to an external AI provider.",
    )
    language: str = Field(default="en", pattern="^(en|te|hi|kn)$")


class RuleMatch(BaseModel):
    rule: str
    description: str
    severity: str


class AnalyzeResponse(BaseModel):
    risk_level: RiskLevel
    risk_label: str
    confidence: float = Field(ge=0.0, le=1.0)
    summary: str
    warning_signs: List[str] = []
    matched_rules: List[RuleMatch] = []
    message_analysis: List[str] = []
    recommended_actions: List[str] = []
    verification_steps: List[str] = []
    ai_analysis: Optional[str] = None
    analysis_mode: str = "rule_based"
    disclaimer: str = (
        "Automated analysis is for educational awareness only and cannot conclusively prove "
        "whether a message is legitimate or fraudulent. Always verify through official channels."
    )
