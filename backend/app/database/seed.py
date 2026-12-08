"""Idempotent database seeder for DigiKavach (20 categories, 4-lang modules, 20 scenarios, 100 quizzes)."""

from __future__ import annotations

import asyncio
import json
import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.database.session import async_session_factory, init_db
from app.models.achievement import Achievement
from app.models.admin import ApplicationSetting
from app.models.learning import LearningContentTranslation, LearningModule, ScamCategory
from app.models.progress import CyberSafetyScore, LearningStreak
from app.models.quiz import QuizOption, QuizQuestion, QuizQuestionTranslation
from app.models.rewards import RewardItem
from app.models.simulation import SimulationScenario
from app.models.user import Role, User, UserProfile

ROLES = [
    ("admin", "Platform administrator with content and user management permissions"),
    ("student", "Student learner with access to academy, scam lab, quizzes, and leaderboard"),
    ("senior", "Senior citizen user with simplified voice-guided protection interface"),
    ("general", "General smartphone user learning digital safety"),
]

SCAM_CATEGORIES = [
    ("UPI Fraud", "upi-fraud", "Fake collect requests, UPI PIN traps, and bogus payment screenshots.", "smartphone", "high"),
    ("QR Code Scams", "qr-code-scams", "Fraudsters claiming you must scan a QR code to receive money.", "qr-code", "high"),
    ("OTP Theft", "otp-theft", "Deceptive calls or messages tricking users into sharing one-time passwords.", "key-round", "high"),
    ("Phishing SMS", "phishing-sms", "Fraudulent text messages with shortened links mimicking banks or utilities.", "message-square-warning", "high"),
    ("Phishing Emails", "phishing-emails", "Spoofed emails imitating trusted institutions to steal logins.", "mail-warning", "medium"),
    ("Fake Job Offers", "fake-job-offers", "Part-time task scams and bogus recruitment demanding registration fees.", "briefcase", "high"),
    ("KYC Update Scams", "kyc-update-scams", "Threats of immediate account suspension unless KYC is updated via link.", "user-check", "high"),
    ("Fake Customer-Care Numbers", "fake-customer-care", "Fraudulent helplines planted in search results and social media.", "phone-call", "high"),
    ("Social Media Impersonation", "social-media-impersonation", "Cloned profiles messaging friends for urgent money transfers.", "users", "medium"),
    ("Account Takeover", "account-takeover", "Unauthorized access to WhatsApp, Instagram, email, or banking accounts.", "lock", "high"),
    ("Online Shopping Fraud", "online-shopping-fraud", "Fake e-commerce sites offering impossible discounts and never delivering.", "shopping-bag", "medium"),
    ("Investment Scams", "investment-scams", "Bogus trading apps and crypto/stock groups promising guaranteed returns.", "trending-up", "high"),
    ("Digital Arrest Scams", "digital-arrest-scams", "Video calls impersonating police/CBI demanding money to avoid arrest.", "shield-alert", "high"),
    ("Remote-Access App Scams", "remote-access-scams", "Tricking victims into installing screen-sharing apps like AnyDesk.", "monitor-smartphone", "high"),
    ("Identity Theft", "identity-theft", "Misuse of Aadhaar, PAN, or personal photos to open loans or SIM cards.", "id-card", "high"),
    ("Password Security", "password-security", "Protecting accounts with strong unique passwords and 2FA.", "key", "medium"),
    ("SIM Swap Fraud", "sim-swap-fraud", "Fraudsters cloning or transferring your mobile number to hijack OTPs.", "sim-card", "high"),
    ("Gaming Scams", "gaming-scams", "Fake in-game currency offers, malicious APKs, and account theft.", "gamepad-2", "medium"),
    ("Fake Loan Applications", "fake-loan-apps", "Predatory unverified apps harvesting contacts and harassing borrowers.", "banknote", "high"),
    ("Romance & Impersonation Scams", "romance-scams", "Long-term emotional manipulation online leading to financial demands.", "heart-crack", "medium"),
]

ACHIEVEMENTS = [
    ("First Step", "Completed your first learning module or safety check", "award", {"type": "first_login"}, 25),
    ("Academy Explorer", "Completed 3 Cyber Safety Academy modules", "book-open", {"type": "modules_completed", "count": 3}, 50),
    ("Quiz Champion", "Scored 80% or higher in a Cyber Safety Quiz", "trophy", {"type": "quiz_score", "min_score": 80}, 75),
    ("Scam Spotter", "Completed 5 quiz attempts to sharpen your instincts", "shield-check", {"type": "quiz_attempts", "count": 5}, 100),
    ("Cyber Guardian", "Reached 200 total Cyber Safety points", "shield", {"type": "total_points", "count": 200}, 150),
]


def _build_module_payload(name: str, description: str) -> str:
    return json.dumps(
        {
            "what_is_this_scam": f"{name} involves fraudsters deceiving people through digital channels. {description}",
            "how_does_it_work": f"Attackers create false urgency, fear, or attractive promises tied to {name.lower()} so targets act before verifying independently.",
            "realistic_example": f"Fictional Example: You receive an unsolicited message regarding {name.lower()}, urging you to click an unverified link, share an OTP, or approve a payment.",
            "warning_signs": [
                "Artificial urgency or threat of immediate loss/suspension",
                "Requests for OTP, UPI PIN, CVV, or remote screen sharing",
                "Shortened or misspelled links instead of official domains",
                "Unsolicited promises of guaranteed profit or free rewards",
            ],
            "manipulation_tactics": "Scammers exploit fear (account blocking, arrest), greed (prizes, returns), or urgency (expiring deadlines) to bypass calm verification.",
            "protection_steps": [
                "Never share OTPs, UPI PINs, CVV, or passwords with anyone",
                "Verify alerts inside official apps or using printed helpline numbers",
                "Do not click shortened links or sideload unknown APK files",
            ],
            "victim_steps": [
                "Call the National Cyber Crime Helpline 1930 immediately",
                "Report the incident at https://cybercrime.gov.in/",
                "Contact your bank or UPI app via official channels to freeze compromised cards or accounts",
                "Save transaction IDs, UTR numbers, screenshots, and caller details",
            ],
        }
    )


async def _is_baseline_seeded(db: AsyncSession) -> bool:
    """Fast-path check to skip 100+ seed lookups on warm/serverless cold starts."""
    from app.database.quiz_bank_data import QUIZ_BANK
    from app.database.scenario_bank_data import SIMULATION_BANK

    cat_count = (await db.execute(select(func.count(ScamCategory.id)))).scalar_one()
    mod_count = (await db.execute(select(func.count(LearningModule.id)))).scalar_one()
    quiz_count = (await db.execute(select(func.count(QuizQuestion.id)))).scalar_one()
    sim_count = (await db.execute(select(func.count(SimulationScenario.id)))).scalar_one()
    reward_count = (await db.execute(select(func.count(RewardItem.id)))).scalar_one()
    if (
        cat_count < len(SCAM_CATEGORIES)
        or mod_count < len(SCAM_CATEGORIES)
        or quiz_count < len(QUIZ_BANK)
        or sim_count < len(SIMULATION_BANK)
        or reward_count < 6
    ):
        return False

    admin_res = await db.execute(
        select(User.full_name).where(User.email == "admin@cybershield.in")
    )
    if admin_res.scalar_one_or_none() != "DigiKavach Admin":
        return False

    setting_res = await db.execute(
        select(ApplicationSetting.value).where(ApplicationSetting.key == "emergency_resources")
    )
    setting_val = setting_res.scalar_one_or_none()
    if not setting_val or "CyberShield India" in setting_val:
        return False

    i18n_res = await db.execute(
        select(ApplicationSetting.value).where(ApplicationSetting.key == "seed_i18n_version")
    )
    if i18n_res.scalar_one_or_none() != "v2":
        return False

    return True


async def seed_database(db: AsyncSession) -> None:
    """Seed roles, admin user, 20 categories, 4-language modules, 20 scenarios, 100 quizzes."""
    from app.database.quiz_bank_data import QUIZ_BANK
    from app.database.scenario_bank_data import SIMULATION_BANK, build_localized_module_content

    if await _is_baseline_seeded(db):
        return

    # 1. Roles
    for role_name, desc in ROLES:
        existing = await db.execute(select(Role).where(Role.name == role_name))
        if existing.scalar_one_or_none() is None:
            db.add(Role(name=role_name, description=desc))
    await db.flush()

    # 2. Admin user
    admin_res = await db.execute(select(User).where(User.email == "admin@cybershield.in"))
    existing_admin = admin_res.scalar_one_or_none()
    if existing_admin is None:
        admin = User(
            email="admin@cybershield.in",
            hashed_password=hash_password("CyberShield@2024"),
            full_name="DigiKavach Admin",
            role_name="admin",
            preferred_language="en",
            is_active=True,
        )
        db.add(admin)
        await db.flush()
        db.add(UserProfile(user_id=admin.id))
        db.add(CyberSafetyScore(user_id=admin.id))
        db.add(LearningStreak(user_id=admin.id))
    elif existing_admin.full_name == "CyberShield Admin":
        existing_admin.full_name = "DigiKavach Admin"

    # 3. 20 Scam Categories + 20 Modules + te/hi/kn Translations (batched)
    existing_cats = {
        c.slug: c for c in (await db.execute(select(ScamCategory))).scalars().all()
    }
    existing_mods = {
        m.slug: m for m in (await db.execute(select(LearningModule))).scalars().all()
    }
    existing_trs = {
        (tr.module_id, tr.language): tr
        for tr in (await db.execute(select(LearningContentTranslation))).scalars().all()
    }

    cat_by_slug: dict[str, ScamCategory] = {}
    new_cats: list[ScamCategory] = []
    new_mods: list[LearningModule] = []
    new_trs: list[LearningContentTranslation] = []

    for order, (name, slug, desc, icon, severity) in enumerate(SCAM_CATEGORIES, start=1):
        cat = existing_cats.get(slug)
        if cat is None:
            cat = ScamCategory(
                id=str(uuid.uuid4()),
                name=name,
                slug=slug,
                description=desc,
                icon=icon,
                severity=severity,
                display_order=order,
                is_active=True,
            )
            new_cats.append(cat)
        cat_by_slug[slug] = cat

        mod_slug = f"guide-{slug}"
        mod = existing_mods.get(mod_slug)
        if mod is None:
            mod = LearningModule(
                id=str(uuid.uuid4()),
                category_id=cat.id,
                title=f"Understanding & Preventing {name}",
                slug=mod_slug,
                content=_build_module_payload(name, desc),
                difficulty="beginner" if order <= 10 else "intermediate",
                duration_minutes=8,
                display_order=order,
                is_published=True,
            )
            new_mods.append(mod)

        for lang in ("te", "hi", "kn"):
            tr_title, tr_content = build_localized_module_content(lang, slug, name, desc)
            existing_tr = existing_trs.get((mod.id, lang))
            if existing_tr is None:
                new_trs.append(
                    LearningContentTranslation(
                        module_id=mod.id,
                        language=lang,
                        title=tr_title,
                        content=tr_content,
                    )
                )
            elif existing_tr.title != tr_title or existing_tr.content != tr_content:
                existing_tr.title = tr_title
                existing_tr.content = tr_content

    if new_cats:
        db.add_all(new_cats)
        await db.flush()
    if new_mods:
        db.add_all(new_mods)
        await db.flush()
    if new_trs:
        db.add_all(new_trs)

    # 4. 100 Quiz Questions across all 20 categories (batched)
    existing_texts = {
        row[0] for row in (await db.execute(select(QuizQuestion.question_text))).all()
    }
    if len(existing_texts) < len(QUIZ_BANK):
        new_questions: list[QuizQuestion] = []
        new_options: list[QuizOption] = []
        for cat_slug, q_text, explanation, diff, options in QUIZ_BANK:
            if q_text in existing_texts:
                continue
            cat = cat_by_slug.get(cat_slug)
            if not cat:
                continue
            q_id = str(uuid.uuid4())
            new_questions.append(
                QuizQuestion(
                    id=q_id,
                    category_id=cat.id,
                    question_text=q_text,
                    explanation=explanation,
                    difficulty=diff,
                    points=10,
                    is_active=True,
                )
            )
            for idx, (opt_text, is_correct) in enumerate(options):
                new_options.append(
                    QuizOption(
                        question_id=q_id,
                        option_text=opt_text,
                        is_correct=is_correct,
                        display_order=idx,
                    )
                )
        if new_questions:
            db.add_all(new_questions)
            await db.flush()
            db.add_all(new_options)

    # 5. 20 Simulation Scenarios across all 20 categories
    existing_sim_titles = {
        row[0] for row in (await db.execute(select(SimulationScenario.title))).all()
    }
    for cat_slug, title, desc, data, diff, pts in SIMULATION_BANK:
        if title in existing_sim_titles:
            continue
        cat = cat_by_slug.get(cat_slug)
        if not cat:
            continue
        db.add(
            SimulationScenario(
                category_id=cat.id,
                title=title,
                description=desc,
                scenario_data=json.dumps(data),
                difficulty=diff,
                points=pts,
                is_active=True,
            )
        )

    # 6. Achievements (batched)
    existing_ach_names = {row[0] for row in (await db.execute(select(Achievement.name))).all()}
    for name, desc, icon, criteria, pts in ACHIEVEMENTS:
        if name not in existing_ach_names:
            db.add(
                Achievement(
                    name=name,
                    description=desc,
                    icon=icon,
                    criteria=json.dumps(criteria),
                    points=pts,
                )
            )

    # 7. Default ApplicationSetting for emergency resources
    from app.api.v1.emergency import DEFAULT_EMERGENCY_RESOURCES

    setting_res = await db.execute(
        select(ApplicationSetting).where(ApplicationSetting.key == "emergency_resources")
    )
    existing_setting = setting_res.scalar_one_or_none()
    if existing_setting is None:
        db.add(
            ApplicationSetting(
                key="emergency_resources",
                value=json.dumps(DEFAULT_EMERGENCY_RESOURCES),
                description="Official India cybercrime helpline and localized emergency guidance",
            )
        )
    elif "CyberShield India" in existing_setting.value:
        existing_setting.value = json.dumps(DEFAULT_EMERGENCY_RESOURCES)

    # 8. Rewards Catalog Items
    rewards_catalog = [
        (
            "starter-defender-badge",
            "Cyber Defender Starter Badge",
            "First milestone badge recognizing your proactive start in digital fraud defense.",
            "badge",
            40,
            1,
            "shield-check",
        ),
        (
            "upi-safety-champion",
            "UPI & QR Safety Champion Emblem",
            "Earned by learners mastering safe UPI, PIN, and QR verification habits.",
            "badge",
            75,
            1,
            "smartphone",
        ),
        (
            "scam-buster-title",
            "Verified Scam Buster Title",
            "Community recognition title for consistent Scam Lab & Quiz accuracy.",
            "title",
            100,
            2,
            "award",
        ),
        (
            "senior-guardian-ally",
            "Family & Senior Safety Ally Badge",
            "Recognizes readiness to guide family members and elders against phone fraud.",
            "badge",
            120,
            2,
            "users",
        ),
        (
            "digikavach-foundation-cert",
            "DigiKavach Cyber Awareness Certificate",
            "Downloadable educational certificate with unique verification code.",
            "certificate",
            150,
            2,
            "file-badge",
        ),
        (
            "digikavach-master-cert",
            "DigiKavach Master Cyber Sentinel Certificate",
            "Top educational distinction for sustained cyber safety excellence across modules and labs.",
            "certificate",
            250,
            3,
            "trophy",
        ),
    ]
    existing_reward_slugs = {row[0] for row in (await db.execute(select(RewardItem.slug))).all()}
    for slug, title, desc, cat, cost, min_lvl, icon in rewards_catalog:
        if slug not in existing_reward_slugs:
            db.add(
                RewardItem(
                    slug=slug,
                    title=title,
                    description=desc,
                    category=cat,
                    cost_points=cost,
                    min_level=min_lvl,
                    icon=icon,
                    is_active=True,
                )
            )

    from app.database.quiz_i18n import QUIZ_I18N

    # Seed QuizQuestionTranslation rows when missing
    all_questions = (await db.execute(select(QuizQuestion))).scalars().all()
    existing_qqt = {
        (row[0], row[1])
        for row in (await db.execute(select(QuizQuestionTranslation.question_id, QuizQuestionTranslation.language))).all()
    }
    new_qqt: list[QuizQuestionTranslation] = []
    for qq in all_questions:
        tr_langs = QUIZ_I18N.get(qq.question_text)
        if not tr_langs:
            continue
        for lang in ("te", "hi", "kn"):
            if (qq.id, lang) not in existing_qqt and lang in tr_langs:
                new_qqt.append(
                    QuizQuestionTranslation(
                        question_id=qq.id,
                        language=lang,
                        question_text=tr_langs[lang]["q"],
                        explanation=tr_langs[lang]["e"],
                    )
                )
    if new_qqt:
        db.add_all(new_qqt)

    # Mark i18n seed version so serverless cold starts stay fast once upgraded
    i18n_setting = (
        await db.execute(select(ApplicationSetting).where(ApplicationSetting.key == "seed_i18n_version"))
    ).scalar_one_or_none()
    if i18n_setting is None:
        db.add(
            ApplicationSetting(
                key="seed_i18n_version",
                value="v2",
                description="Version stamp for complete 4-language content translations",
            )
        )
    else:
        i18n_setting.value = "v2"

    await db.commit()


async def _main() -> None:
    await init_db()
    async with async_session_factory() as session:
        await seed_database(session)
    print("Database initialized and seeded with 20 categories, 4-lang modules, 20 scenarios, and 100 quiz questions.")


if __name__ == "__main__":
    asyncio.run(_main())
