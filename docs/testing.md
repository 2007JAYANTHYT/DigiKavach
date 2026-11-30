# DigiKavach — Testing & Verification Guide

## Backend Tests (Pytest + AsyncIO + HTTPX)
```bash
cd backend
python -m pytest -v
```
Covers:
- `/api/v1/health` and HTTP security headers
- Multilingual emergency resources (`en`, `te`, `hi`, `kn`)
- Registration, login, token refresh, `/auth/me`, duplicate email rejection
- Admin privilege escalation prevention (`422`) and RBAC enforcement (`401`/`403`)
- Sliding-window rate limiting (`429`)
- End-to-end learning progress, 4-language module translation, 100 quiz question bank, 20 simulation scenarios, score calculation, and privacy-masked leaderboard
- AI Analyzer rule-based fallback, prompt-injection safety, and NVIDIA NIM integration with PII redaction (mocked HTTP transport)

## Frontend Tests (Vitest + React Testing Library)
```bash
cd frontend
npm test
```
Covers:
- Landing page branding and 1930 helpline CTAs
- Multilingual switching (`en`, `hi`, `te`, `kn`)
- Protected route redirection for unauthenticated access to `/admin`
- Client-side login validation
- Senior Citizen Protection Mode rendering all 8 situation cards, step-by-step navigation, and TTS voice fallback alert

## Production Build Verification
```bash
cd frontend
npm run build
```
Runs `tsc -b` strict TypeScript checking and `vite build`.
