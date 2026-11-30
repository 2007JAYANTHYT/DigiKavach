# DigiKavach — REST API Documentation (`/api/v1`)

Interactive OpenAPI/Swagger docs are served automatically by FastAPI at `/docs` and `/redoc`.

## Health
- `GET /api/v1/health` — Public. Executes `SELECT 1` to verify database readiness.

## Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Public. Accepts `{ name, email, password, user_type ("student"|"senior"|"general"), language ("en"|"te"|"hi"|"kn") }`. Returns `201` with `{ access_token, refresh_token, token_type, user }`.
- `POST /api/v1/auth/login` — Public (rate-limited 10/min). Returns `200` with tokens + user summary.
- `POST /api/v1/auth/supabase` — Public. Verifies a Supabase OAuth/Google `supabase_access_token` server-side against Supabase Auth (`GET /auth/v1/user`), provisions/links the local user, grants welcome bonus coins on creation, and returns DigiKavach JWT tokens.
- `POST /api/v1/auth/refresh` — Public. Rotates access + refresh token pair using a valid refresh token.
- `POST /api/v1/auth/logout` — Bearer Auth.
- `GET /api/v1/auth/me` — Bearer Auth. Returns serialized current `UserResponse`.

## Cyber Safety Academy (`/api/v1/learning`)
- `GET /api/v1/learning/categories` — Bearer Auth. Lists all active scam categories ordered by `display_order`.
- `GET /api/v1/learning/modules?category_id=&difficulty=&lang=en|te|hi|kn` — Bearer Auth. Lists published modules with localized content.
- `GET /api/v1/learning/modules/{module_id}?lang=en|te|hi|kn` — Bearer Auth. Returns single localized module.
- `POST /api/v1/learning/progress` — Bearer Auth. Upserts completion state, updates learning streak, recalculates Cyber Safety Score, and awards eligible achievements.

## Scam Lab (`/api/v1/simulations`)
- `GET /api/v1/simulations?category_id=&difficulty=` — Bearer Auth. Lists fictional scam simulation scenarios.
- `GET /api/v1/simulations/{scenario_id}` — Bearer Auth.
- `POST /api/v1/simulations/attempts` — Bearer Auth. Records user choice (`reported | ignored | fell_for_it`), updates score & achievements.
- `GET /api/v1/simulations/history` — Bearer Auth.

## Quiz Center (`/api/v1/quizzes`)
- `GET /api/v1/quizzes?category_id=&difficulty=&lang=&limit=10&randomize=false` — Bearer Auth. Returns questions and options **without** exposing `is_correct`.
- `POST /api/v1/quizzes/attempts` — Bearer Auth. Grades answers server-side, persists `QuizAttempt` + `QuizResponse`, returns score and per-question explanations.
- `GET /api/v1/quizzes/history` — Bearer Auth.

## AI Scam Message Analyzer (`/api/v1/analyzer`)
- `POST /api/v1/analyzer/analyze` — Bearer Auth (rate-limited 15/min).
  - Body: `{ message, context?, consent_external_ai: boolean }`
  - Runs deterministic rule analysis first.
  - Only sends PII-redacted text to NVIDIA NIM (`AI_BASE_URL/chat/completions`) when `consent_external_ai=true` and `AI_API_KEY` is configured.
  - Returns structured sections: `risk_level`, `risk_label`, `warning_signs`, `message_analysis`, `recommended_actions`, `verification_steps`, `ai_analysis`, `analysis_mode`, `disclaimer`.

## User & Gamification (`/api/v1/users`)
- `GET /api/v1/users/profile` / `PATCH /api/v1/users/profile`
- `PATCH /api/v1/users/language`
- `GET /api/v1/users/progress`
- `GET /api/v1/users/score`
- `GET /api/v1/users/achievements`
- `GET /api/v1/users/dashboard`
- `GET /api/v1/users/leaderboard` — Privacy-masked display names (`"First L."`), never returns emails/phones.

## Emergency Help (`/api/v1/emergency`)
- `GET /api/v1/emergency/resources?lang=en|te|hi|kn` — Public. Returns `1930`, `https://cybercrime.gov.in/`, localized checklist, warnings, and scope disclaimer.

## Rewards System (`/api/v1/rewards`)
- `GET /api/v1/rewards/wallet` — Bearer Auth. Returns balance, earned/spent totals, daily bonus eligibility, rewards catalog, and coin transaction ledger.
- `POST /api/v1/rewards/daily-bonus` — Bearer Auth. Claims `+15` Kavach Coins once per UTC day.
- `POST /api/v1/rewards/redeem/{reward_id}` — Bearer Auth. Redeems an unlocked badge, title, or educational certificate using Kavach Coins and generates a unique `DK-...` verification claim code.

## Admin Console (`/api/v1/admin`) — Admin Role Required (`403` otherwise)
- `GET /api/v1/admin/analytics` — Live DB counts & averages.
- `GET /api/v1/admin/users` / `PATCH /api/v1/admin/users/{user_id}`
- `POST /api/v1/admin/content` / `PATCH /api/v1/admin/content/{resource_id}` / `DELETE /api/v1/admin/content/{resource_id}`
- `GET /api/v1/admin/audit-logs`
