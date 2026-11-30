# DigiKavach — Deployment & Android Build Guide

## 1. Environment Variables
Copy `.env.example` to `.env` (never commit `.env`):
```env
DATABASE_URL=postgresql+asyncpg://user:password@host:5432/cybershield
SECRET_KEY=<generate-64-char-random-secret>
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7
AI_PROVIDER=nvidia
AI_API_KEY=<your-nvapi-key>
AI_BASE_URL=https://integrate.api.nvidia.com/v1
AI_MODEL=nvidia/nemotron-3.5-bolt-e4b
CORS_ORIGINS=["https://your-frontend-domain.com"]
```

## 2. Database Migrations & Seed
```bash
cd backend
pip install -r requirements.txt
python -m alembic upgrade head
python -m app.database.seed
```
> Change the default seeded admin password (`admin@cybershield.in`) immediately after initial setup in any deployed environment.

## 3. Running Backend & Frontend
Backend:
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Frontend (build static bundle for Nginx / Vercel / Netlify / Cloudflare Pages):
```bash
cd frontend
npm install
VITE_API_URL=https://api.your-domain.com/api/v1 npm run build
```

## 4. Android APK / AAB Build (Capacitor)
1. In **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**, add:
   - `in.digikavach.app://auth/callback` (for native Android Google OAuth deep links)
   - `http://localhost:3000/auth/callback` (for local web dev)
   - `https://your-web-domain.com/auth/callback` (for production web)
2. Build and sync Capacitor:
```bash
cd frontend
VITE_ANDROID_API_URL=https://api.your-domain.com/api/v1 npm run build
npx cap sync android
cd android
```
- **Debug APK**: `.\gradlew.bat assembleDebug` (or via `java -Xmx512m -jar gradle\wrapper\gradle-wrapper.jar assembleDebug` if Windows PowerShell strips empty `-classpath` in `gradlew.bat`)
- **Signed Release AAB (Google Play)**: Open `frontend/android` in Android Studio → `Build → Generate Signed Bundle / APK → Android App Bundle`.
