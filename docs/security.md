# DigiKavach — Security Architecture

## Implemented Controls

1. **Password Security**: Passwords hashed using **Argon2id** (`argon2-cffi`). Minimum 8 characters enforced on registration.
2. **Token Authentication**: Short-lived JWT access tokens (`15m` default) and refresh tokens (`7d` default) signed with HS256 (`SECRET_KEY` loaded from environment).
3. **Server-Side RBAC**:
   - Registration restricts `user_type` strictly to `student`, `senior`, or `general` via Pydantic validation (`422` if `admin` attempted).
   - Admin endpoints enforce `get_admin_user` checking `user.role_name == "admin"` from the database on every request.
4. **AI Privacy & Prompt Injection Safeguards**:
   - External AI calls (`AI_PROVIDER=nvidia`, `https://integrate.api.nvidia.com/v1`) never execute unless `consent_external_ai=true`.
   - `redact_sensitive_pii()` masks 12-digit IDs, Indian mobile numbers, email addresses, and UPI handles before external AI transmission.
   - Untrusted user text is wrapped inside `<UNTRUSTED_DATA>...</UNTRUSTED_DATA>` with explicit system instructions ignoring commands inside data tags.
   - Submitted messages are never persisted to the database or written into logs.
5. **Rate Limiting & HTTP Security Headers**:
   - Sliding-window limiter (`app/middleware/rate_limit.py`) protects `/auth/login`, `/auth/register`, `/analyzer/analyze`, and general routes (`429 Too Many Requests`).
   - Responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.
6. **SQL Injection & XSS Protection**:
   - All queries use SQLAlchemy parameterized ORM statements.
   - React JSX escapes rendered content by default.
7. **Mobile Hardening**:
   - `AndroidManifest.xml` requests only `android.permission.INTERNET` and disables ADB backups (`android:allowBackup="false"`).
   - `capacitor.config.ts` disables mixed HTTP content (`allowMixedContent: false`) and WebView debugging (`webContentsDebuggingEnabled: false`).
8. **Operational Checklist Before Production Deployment**:
   - Replace `SECRET_KEY` with a cryptographically random 64+ character string.
   - Serve strictly over HTTPS with trusted CORS origins (`CORS_ORIGINS`).
   - Use PostgreSQL (`postgresql+asyncpg://...`) rather than SQLite.
   - Move rate limiter to Redis if running multiple API workers.
