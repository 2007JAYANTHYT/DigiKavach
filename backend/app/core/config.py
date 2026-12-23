"""Application settings loaded from environment variables."""

from __future__ import annotations

import json
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./cybershield.db"

    # Security
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 90
    ALGORITHM: str = "HS256"
    ENABLE_API_DOCS: bool = False

    # AI Provider (defaults to NVIDIA NIM OpenAI-compatible API)
    AI_PROVIDER: str = "nvidia"
    AI_API_KEY: str = ""
    AI_BASE_URL: str = "https://integrate.api.nvidia.com/v1"
    AI_MODEL: str = "qwen/qwen4-35b-a3b"

    # VirusTotal URL reputation lookup (optional, server-side secret only)
    VIRUSTOTAL_API_KEY: str = ""
    VIRUSTOTAL_BASE_URL: str = "https://www.virustotal.com/api/v3"

    # Supabase Auth (optional for Google OAuth / Supabase token verification)
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""

    # Android APK distribution (optional GitHub Release / Blob URL for mobile install page)
    APK_DOWNLOAD_URL: str = ""

    # CORS
    CORS_ORIGINS: str = '["http://localhost:3000","http://127.0.0.1:3000","http://localhost:5173","http://127.0.0.1:5173","https://localhost","http://localhost","capacitor://localhost"]'

    @property
    def cors_origins_list(self) -> List[str]:
        """Parse JSON or comma-separated origins and always allow Capacitor Android origins."""
        required_native_origins = [
            "https://localhost",
            "http://localhost",
            "capacitor://localhost",
        ]
        raw = (self.CORS_ORIGINS or "").strip()
        parsed: List[str] = []
        if raw.startswith("["):
            try:
                loaded = json.loads(raw)
                if isinstance(loaded, list):
                    parsed = [str(item).strip() for item in loaded if str(item).strip()]
            except (json.JSONDecodeError, TypeError):
                parsed = []
        elif raw:
            parsed = [item.strip() for item in raw.split(",") if item.strip()]

        if not parsed:
            parsed = ["http://localhost:3000", "http://localhost:5173"]

        # Never combine wildcard '*' with allow_credentials=True
        parsed = [o for o in parsed if o != "*"]

        for origin in required_native_origins:
            if origin not in parsed:
                parsed.append(origin)
        return parsed

    @property
    def is_production(self) -> bool:
        return not (self.DATABASE_URL or "").strip().startswith("sqlite")


settings = Settings()
