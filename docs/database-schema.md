# DigiKavach — Database Schema

All 24 relational tables use UUID primary keys (`String(36)` for cross-compatibility between SQLite and PostgreSQL), UTC timestamps (`created_at`, `updated_at`), foreign keys, and indexes on lookup columns. Migrations are managed via Alembic (`backend/alembic`).

## Entity Relationship Diagram

```mermaid
erDiagram
    roles ||--o{ users : assigns
    users ||--o| user_profiles : owns
    users ||--o| cyber_safety_scores : tracks
    users ||--o| learning_streaks : maintains
    users ||--o{ user_progress : logs
    users ||--o{ quiz_attempts : submits
    users ||--o{ simulation_attempts : submits
    users ||--o{ user_achievements : earns
    users ||--o{ admin_audit_logs : records

    scam_categories ||--o{ learning_modules : organizes
    scam_categories ||--o{ quiz_questions : categorizes
    scam_categories ||--o{ simulation_scenarios : categorizes

    learning_modules ||--o{ learning_content_translations : localizes
    quiz_questions ||--o{ quiz_question_translations : localizes
    quiz_questions ||--o{ quiz_options : provides
    simulation_scenarios ||--o{ simulation_translations : localizes
    quiz_attempts ||--o{ quiz_responses : contains
    achievements ||--o{ user_achievements : awards
```

## Table Summary
- **Identity & Access**: `roles`, `users`, `user_profiles`
- **Academy**: `scam_categories` (20 categories), `learning_modules` (20 modules), `learning_content_translations` (`te`, `hi`, `kn`)
- **Quiz Engine**: `quiz_questions` (100 questions), `quiz_question_translations`, `quiz_options`, `quiz_attempts`, `quiz_responses`
- **Scam Lab**: `simulation_scenarios` (20 scenarios), `simulation_translations`, `simulation_attempts`
- **Progress & Gamification**: `user_progress`, `cyber_safety_scores`, `learning_streaks`, `achievements`, `user_achievements`
- **Rewards Wallet & Certificates**: `reward_items`, `user_reward_claims`, `reward_transactions`
- **Administration & Config**: `admin_audit_logs`, `application_settings`

> Raw suspicious messages submitted to `/api/v1/analyzer/analyze` are **never persisted** in the database.
