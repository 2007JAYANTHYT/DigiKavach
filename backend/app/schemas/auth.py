"""Auth request/response schemas."""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import AliasChoices, BaseModel, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(
        min_length=1,
        max_length=255,
        validation_alias=AliasChoices("name", "full_name"),
    )
    user_type: str = Field(
        default="student",
        pattern="^(student|senior|general)$",
        validation_alias=AliasChoices("user_type", "role"),
    )
    language: str = Field(
        default="en",
        pattern="^(en|te|hi|kn)$",
        validation_alias=AliasChoices("language", "preferred_language"),
    )

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError("Password must include at least one uppercase letter, one lowercase letter, and one digit")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(min_length=1)


class SupabaseExchangeRequest(BaseModel):
    supabase_access_token: str = Field(min_length=10)
    user_type: str = Field(default="student", pattern="^(student|senior|general)$")
    language: str = Field(default="en", pattern="^(en|te|hi|kn)$")


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    full_name: str
    role: str
    language: str
    preferred_language: str
    avatar_url: Optional[str] = None
    cyber_score: float = 0.0
    is_active: bool = True
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse
