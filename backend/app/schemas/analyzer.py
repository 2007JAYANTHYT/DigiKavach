"""Analyzer schemas."""

from __future__ import annotations

from enum import Enum
from typing import List, Literal, Optional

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


class ChatHistoryTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=1200)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: str = Field(default="en", pattern="^(en|te|hi|kn)$")
    page_context: Optional[str] = Field(default=None, max_length=120)
    history: List[ChatHistoryTurn] = Field(default_factory=list, max_length=8)


class ChatResponse(BaseModel):
    reply: str
    mode: str = "nvidia_ai"
    model: Optional[str] = None
    related_helpline: str = "1930"
    disclaimer: str = (
        "Kavach AI provides educational cybersecurity awareness guidance only and is not a substitute "
        "for official banking, legal, or law-enforcement verification. In emergencies in India, dial 1930."
    )


class LinkCheckRequest(BaseModel):
    url: str = Field(min_length=1, max_length=2048)
    consent_external_ai: bool = Field(
        default=False,
        description="Explicit user consent before sending a defanged, secret-stripped URL to NVIDIA AI.",
    )
    check_virustotal: bool = Field(
        default=True,
        description="Look up cached VirusTotal URL reputation using a secret-stripped public URL.",
    )
    language: str = Field(default="en", pattern="^(en|te|hi|kn)$")


class VirusTotalSummary(BaseModel):
    status: Literal["checked", "not_indexed", "skipped", "disabled", "unavailable"]
    malicious: int = 0
    suspicious: int = 0
    harmless: int = 0
    undetected: int = 0
    reputation: Optional[int] = None
    flagged_engines: List[str] = []
    categories: List[str] = []
    last_analysis_date: Optional[int] = None
    message: str = ""


class LinkIndicator(BaseModel):
    code: str
    title: str
    description: str
    severity: Literal["low", "moderate", "high"]


class ParsedUrlBreakdown(BaseModel):
    defanged_url: str
    scheme: str
    hostname: str
    registered_domain: str
    tld: str
    port: Optional[int] = None
    path: str
    subdomain_count: int = 0
    is_official_domain: bool = False
    impersonated_brand: Optional[str] = None


class LinkCheckResponse(BaseModel):
    risk_level: RiskLevel
    risk_label: str
    risk_score: int = Field(ge=0, le=100)
    confidence: float = Field(ge=0.0, le=1.0)
    summary: str
    parsed: ParsedUrlBreakdown
    indicators: List[LinkIndicator] = []
    recommended_actions: List[str] = []
    verification_steps: List[str] = []
    virustotal: Optional[VirusTotalSummary] = None
    ai_analysis: Optional[str] = None
    analysis_mode: str = "static_heuristic"
    disclaimer: str
