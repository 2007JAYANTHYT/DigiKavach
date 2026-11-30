# DigiKavach — System Architecture

## Overview
DigiKavach is a full-stack cybersecurity awareness platform built around a single React + TypeScript codebase (web, installable PWA, and Capacitor Android wrapper) backed by an async FastAPI REST API and relational database (SQLite in dev, PostgreSQL in production).

## High-Level Component Architecture

```mermaid
flowchart TB
    subgraph Clients
        WEB["React 19 Web SPA + PWA"]
        AND["Capacitor Android App (in.digikavach.app)"]
    end

    subgraph Backend["FastAPI Backend (/api/v1)"]
        MW["CORS + Rate Limiter + OWASP Headers"]
        AUTH["Auth Service (JWT + Argon2id)"]
        LEARN["Academy Service (20 categories x 4 langs)"]
        SIM["Scam Lab Service (20 fictional scenarios)"]
        QUIZ["Quiz Service (100 questions)"]
        ANALYZE["Scam Analyzer (Rules + PII Redaction + NVIDIA NIM)"]
        PROG["Score, Streak & Achievements Service"]
        ADMIN["RBAC Admin Console + Audit Logger"]
    end

    subgraph Storage
        DB[(SQLite Dev / PostgreSQL Prod)]
        ALEMBIC["Alembic Migrations"]
    end

    subgraph External
        NIM["NVIDIA NIM API (integrate.api.nvidia.com/v1)"]
        TTS["Device Web Speech API (TTS)"]
    end

    WEB --> MW
    AND --> MW
    WEB -.-> TTS
    AND -.-> TTS
    MW --> AUTH & LEARN & SIM & QUIZ & ANALYZE & PROG & ADMIN
    AUTH & LEARN & SIM & QUIZ & PROG & ADMIN --> DB
    ALEMBIC --> DB
    ANALYZE -->|Consent-gated + PII-redacted| NIM
```

## Key Design Decisions
1. **Shared Web + Mobile Codebase**: Capacitor packages `frontend/dist` directly into `frontend/android` with `@capacitor/app` hardware back-button handling and `adjustResize` soft-keyboard handling.
2. **Zero AI Availability Lock-In**: The Scam Message Analyzer runs deterministic rule checks first and falls back smoothly to rule-only results if `AI_API_KEY` is unset or the NVIDIA NIM API times out.
3. **Senior Citizen Accessibility Mode**: Dedicated layout (`SeniorLayout`) with simplified 8-situation workflows (`SeniorDashboard` -> `SeniorSituation`), high contrast, extra-large tap targets, and multilingual Web Speech synthesis with graceful fallback notices.
4. **Server-Side Authorization**: Roles (`student`, `senior`, `general`, `admin`) live in the database; client registration cannot assign `admin`.
