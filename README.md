# 🛡️ DigiKavach

**AI-Powered Cyber Safety and Digital Fraud Awareness Platform**

> *Learn. Identify. Prevent. Protect.*

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-green.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Overview

DigiKavach is an intelligent, interactive, and multilingual cybersecurity awareness platform that:

- **Educates** users about 20+ types of digital fraud through structured learning modules
- **Simulates** real-world scam scenarios in a safe environment (Scam Lab)
- **Analyzes** suspicious messages using AI-powered and rule-based detection
- **Guides** victims through emergency response procedures
- **Supports** 4 languages: English, Telugu, Hindi, and Kannada
- **Includes** a dedicated Senior Citizen Mode with simplified UI and voice guidance

### Target Audience

| Audience | Features |
|----------|----------|
| 🎓 College Students | Full academy, quizzes, achievements, leaderboard |
| 👴 Senior Citizens | Simplified UI, large text, voice guidance, common situations |
| 📱 General Users | Scam analyzer, emergency help, learning modules |
| 🏫 School Students | Age-appropriate content, gamification |

---

## 🏗️ Architecture

```
CyberShieldIndia/
├── frontend/          # React + TypeScript + Vite
├── backend/           # Python + FastAPI
├── database/          # DB documentation
├── docs/              # Architecture & API docs
├── screenshots/       # Demo screenshots
├── .env.example       # Environment template
└── README.md
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query |
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.0 (async), Alembic, Pydantic v2 |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | JWT (access + refresh tokens), Argon2id hashing |
| AI | Configurable cloud AI (defaults to NVIDIA NIM API) + rule-based fallback |
| Mobile | Capacitor 8 (Android) |
| Testing | Pytest, Vitest, React Testing Library |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- npm 8+

### 1. Clone & Configure

```bash
cd CyberShieldIndia
cp .env.example backend/.env
# Edit backend/.env with your SECRET_KEY and optional NVIDIA NIM AI_API_KEY
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python -m alembic upgrade head  # Apply database schema migrations
python -m app.database.seed    # Seed 20 categories, 4-lang modules, 20 scenarios, 100 quizzes
uvicorn app.main:app --reload  # Start at http://localhost:8000
```

API docs available at: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev    # Start at http://localhost:3000
```

### 4. Default Admin Account

```
Email:    admin@cybershield.in
Password: CyberShield@2024
```

---

## 📱 Core Modules

### 1. Cyber Safety Academy
Structured learning covering 20 scam categories with multilingual content.

### 2. Scam Lab (Interactive Simulator)
20+ realistic scam scenarios at beginner/intermediate/advanced levels.

### 3. AI Scam Message Analyzer
Paste suspicious messages for AI-powered analysis with risk assessment.

### 4. Senior Citizen Protection Mode
Simplified interface with large buttons, voice guidance, and common situation cards.

### 5. Quiz Center
100+ questions across scam categories with scoring and history.

### 6. Cyber Safety Score
Performance-based score (0-100) from quizzes, simulations, and learning.

### 7. Emergency Cyber Help
- Helpline: **1930** (National Cyber Crime Helpline)
- Portal: [cybercrime.gov.in](https://cybercrime.gov.in/)
- Step-by-step emergency checklists

### 8. Gamification & Rewards Center
Points, Kavach Coins wallet, daily check-in bonuses, learning streaks, achievements, downloadable certificates with verification codes, and optional privacy-safe leaderboard.

### 9. Google Login via Supabase Auth
Sign in or register via **Google OAuth (Supabase Auth)** in addition to standard Argon2id email/password accounts. Configure Google provider in Supabase Dashboard with Site URL `http://localhost:3000` and redirect URI `http://localhost:3000/auth/callback` (plus your production domain `/auth/callback`).

### 9. Admin Dashboard
User management, content CRUD, analytics, and audit logs.

### 10. Multilingual Support
Full support for English, Telugu, Hindi, and Kannada.

---

## 🔒 Security

- Argon2id password hashing
- Short-lived JWT tokens (15 min access, 7 day refresh)
- Server-side role enforcement
- Rate limiting on sensitive endpoints
- CORS restrictions
- SQL injection protection (parameterized ORM)
- No client-side API key exposure
- Prompt injection protection on AI analyzer
- Audit logging for admin actions
- No real OTP/PIN/credential collection

---

## 🧪 Testing

```bash
# Backend tests
cd backend
python -m pytest -v

# Frontend tests & production build
cd frontend
npm test
npm run build
```

---

## 📦 Android Build

```bash
cd frontend
npm run build
npx cap sync android
npx cap open android    # Opens in Android Studio
```

Build Debug APK via CLI:
```bash
cd frontend/android
java -Xmx512m -Dorg.gradle.appname=gradlew -jar gradle\wrapper\gradle-wrapper.jar assembleDebug
```
Build Release AAB in Android Studio: `Build → Generate Signed Bundle / APK → Android App Bundle`.

---

## 🌍 Environment Variables

See [.env.example](.env.example) for all configuration options.

---

## 📄 Documentation

- [Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Database Schema](docs/database-schema.md)
- [Security](docs/security.md)
- [Deployment](docs/deployment.md)

---

## ⚠️ Disclaimers

- This platform is for **educational purposes**. Automated analysis cannot conclusively verify message authenticity.
- The Cyber Safety Score represents **educational performance only**, not actual security status.
- All simulation scenarios use **fictional data**. No real victim information or working phishing pages.
- Emergency resources are informational. This application does not directly contact authorities.

---

## 📝 License

MIT License — see [LICENSE](LICENSE) for details.

---

*Built with ❤️ for digital safety awareness in India*
