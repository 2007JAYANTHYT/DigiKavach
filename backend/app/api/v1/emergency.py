"""Emergency Cyber Help API routes (publicly accessible for immediate crisis access)."""

from __future__ import annotations

import json

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db
from app.models.admin import ApplicationSetting

router = APIRouter(prefix="/emergency", tags=["Emergency"])

DEFAULT_EMERGENCY_RESOURCES = {
    "helpline": "1930",
    "portal_url": "https://cybercrime.gov.in/",
    "portal_name": "National Cyber Crime Reporting Portal",
    "translations": {
        "en": {
            "title": "Emergency Cyber Fraud Help (India)",
            "subtitle": "Act immediately if you shared an OTP, clicked a suspicious link, or lost money.",
            "disclaimer": "DigiKavach provides official guidance only. It does not directly contact police, submit complaints, block bank accounts, or guarantee recovery of money.",
            "warning": "Never search random customer-care numbers online. Only use numbers printed on your official bank card, passbook, or official bank app.",
            "checklist": [
                "Call the National Cyber Crime Helpline 1930 immediately to report financial cyber fraud.",
                "File a complaint at https://cybercrime.gov.in/ with complete transaction details.",
                "Contact your bank or UPI provider immediately via official channels to freeze compromised cards or accounts.",
                "Preserve evidence: transaction IDs, UTR numbers, screenshots, SMS alerts, and caller numbers.",
                "Change banking, UPI, and email passwords using a trusted, safe device.",
            ],
        },
        "te": {
            "title": "అత్యవసర సైబర్ మోసాల సహాయం (భారతదేశం)",
            "subtitle": "మీరు OTP షేర్ చేసినా, అనుమానాస్పద లింక్ క్లిక్ చేసినా లేదా డబ్బు కోల్పోయినా వెంటనే చర్య తీసుకోండి.",
            "disclaimer": "DigiKavach అధికారిక మార్గదర్శకత్వం మాత్రమే అందిస్తుంది. ఇది నేరుగా పోలీసులకు ఫిర్యాదు చేయదు లేదా బ్యాంక్ ఖాతాలను బ్లాక్ చేయదు.",
            "warning": "ఆన్‌లైన్‌లో వచ్చే అనధికారిక కస్టమర్ కేర్ నంబర్లను ఎప్పుడూ నమ్మకండి. మీ బ్యాంక్ కార్డ్ లేదా పాస్‌బుక్‌పై ఉన్న అధికారిక నంబర్‌ను మాత్రమే ఉపయోగించండి.",
            "checklist": [
                "ఆర్థిక సైబర్ మోసాన్ని నివేదించడానికి వెంటనే జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కు కాల్ చేయండి.",
                "పూర్తి లావాదేవీ వివరాలతో https://cybercrime.gov.in/ లో ఫిర్యాదు నమోదు చేయండి.",
                "కార్డ్ లేదా ఖాతాను నిలిపివేయడానికి మీ బ్యాంక్ లేదా UPI యాప్ అధికారిక కస్టమర్ కేర్‌ను వెంటనే సంప్రదించండి.",
                "లావాదేవీ IDలు, UTR నంబర్లు, స్క్రీన్‌షాట్లు మరియు SMS సందేశాలను భద్రపరచండి.",
                "సురక్షితమైన పరికరం ద్వారా మీ బ్యాంక్ మరియు ఇమెయిల్ పాస్‌వర్డ్‌లను మార్చండి.",
            ],
        },
        "hi": {
            "title": "आपातकालीन साइबर धोखाधड़ी सहायता (भारत)",
            "subtitle": "यदि आपने OTP साझा किया है, संदिग्ध लिंक पर क्लिक किया है, या पैसे खो दिए हैं, तो तुरंत कदम उठाएं।",
            "disclaimer": "DigiKavach केवल आधिकारिक मार्गदर्शन प्रदान करता है। यह सीधे पुलिस को रिपोर्ट नहीं भेजता और न ही बैंक खाते ब्लॉक करता है।",
            "warning": "इंटरनेट पर अनजान कस्टमर केयर नंबरों पर कभी भरोसा न करें। केवल अपने बैंक कार्ड, पासबुक या आधिकारिक ऐप पर दिए गए नंबर का ही उपयोग करें।",
            "checklist": [
                "वित्तीय साइबर धोखाधड़ी की रिपोर्ट करने के लिए तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें।",
                "पूरी लेनदेन जानकारी के साथ https://cybercrime.gov.in/ पर शिकायत दर्ज करें।",
                "कार्ड या खाते को ब्लॉक करने के लिए आधिकारिक माध्यम से तुरंत अपने बैंक या UPI प्रदाता से संपर्क करें।",
                "सबूत सुरक्षित रखें: ट्रांजेक्शन ID, UTR नंबर, स्क्रीनशॉट, SMS और कॉलर नंबर।",
                "किसी सुरक्षित डिवाइस से अपने बैंकिंग और ईमेल पासवर्ड बदलें।",
            ],
        },
        "kn": {
            "title": "ತುರ್ತು ಸೈಬರ್ ವಂಚನೆ ಸಹಾಯ (ಭಾರತ)",
            "subtitle": "ನೀವು OTP ಹಂಚಿಕೊಂಡಿದ್ದರೆ, ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿದ್ದರೆ ಅಥವಾ ಹಣ ಕಳೆದುಕೊಂಡಿದ್ದರೆ ತಕ್ಷಣ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ.",
            "disclaimer": "DigiKavach ಅಧಿಕೃತ ಮಾರ್ಗದರ್ಶನವನ್ನು ಮಾತ್ರ ನೀಡುತ್ತದೆ. ಇದು ನೇರವಾಗಿ ಪೊಲೀಸರಿಗೆ ದೂರು ಸಲ್ಲಿಸುವುದಿಲ್ಲ ಅಥವಾ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ಬ್ಲಾಕ್ ಮಾಡುವುದಿಲ್ಲ.",
            "warning": "ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸಿಗುವ ಅನಧಿಕೃತ ಕಸ್ಟಮರ್ ಕೇರ್ ಸಂಖ್ಯೆಗಳನ್ನು ಎಂದಿಗೂ ಬಳಸಬೇಡಿ. ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಅಥವಾ ಪಾಸ್‌ಬುಕ್‌ನಲ್ಲಿರುವ ಅಧಿಕೃತ ಸಂಖ್ಯೆಯನ್ನು ಮಾತ್ರ ಬಳಸಿ.",
            "checklist": [
                "ಹಣಕಾಸು ಸೈಬರ್ ವಂಚನೆಯನ್ನು ವರದಿ ಮಾಡಲು ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.",
                "ಸಂಪೂರ್ಣ ವಹಿವಾಟು ವಿವರಗಳೊಂದಿಗೆ https://cybercrime.gov.in/ ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.",
                "ಕಾರ್ಡ್ ಅಥವಾ ಖಾತೆಯನ್ನು ತಡೆಹಿಡಿಯಲು ಅಧಿಕೃತ ಚಾನಲ್ ಮೂಲಕ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಅಥವಾ UPI ಪೂರೈಕೆದಾರರನ್ನು ತಕ್ಷಣ ಸಂಪರ್ಕಿಸಿ.",
                "ಸಾಕ್ಷ್ಯಗಳನ್ನು ಉಳಿಸಿ: ವಹಿವಾಟು ID, UTR ಸಂಖ್ಯೆಗಳು, ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳು ಮತ್ತು SMS ವಿವರಗಳು.",
                "ಸುರಕ್ಷಿತ ಸಾಧನದ ಮೂಲಕ ನಿಮ್ಮ ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಇಮೇಲ್ ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ.",
            ],
        },
    },
}


@router.get("/resources")
async def get_emergency_resources(
    lang: str = Query(default="en", pattern="^(en|te|hi|kn)$"),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Return official India emergency helpline info and localized steps."""
    data = DEFAULT_EMERGENCY_RESOURCES
    res = await db.execute(
        select(ApplicationSetting).where(ApplicationSetting.key == "emergency_resources")
    )
    setting = res.scalar_one_or_none()
    if setting:
        try:
            loaded = json.loads(setting.value)
            if isinstance(loaded, dict) and "translations" in loaded:
                data = loaded
        except json.JSONDecodeError:
            pass

    translations = data.get("translations", {})
    localized = translations.get(lang) or translations.get("en", {})
    return {
        "helpline": data.get("helpline", "1930"),
        "portal_url": data.get("portal_url", "https://cybercrime.gov.in/"),
        "portal_name": data.get("portal_name", "National Cyber Crime Reporting Portal"),
        "language": lang,
        **localized,
    }
