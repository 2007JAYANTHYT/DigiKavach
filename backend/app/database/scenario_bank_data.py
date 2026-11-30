"""20 fictional Scam Lab simulation scenarios + 4-language educational module translations."""

from __future__ import annotations

import json

# Each scenario: (category_slug, title, description, scenario_dict, difficulty, points)
SIMULATION_BANK: list[tuple[str, str, str, dict, str, int]] = [
    (
        "upi-fraud",
        "Fake UPI Collect Request from Buyer",
        "An online buyer sends a collect request claiming you must approve with your UPI PIN to receive money.",
        {
            "channel": "UPI Payment App",
            "sender": "Fictional Buyer (buyer-pay@testbank)",
            "fictional_message": "Fictional Demo: 'Buyer Ramesh has requested Rs. 4,500 from you. Enter your UPI PIN to complete this collect request.'",
            "choices": [
                {"action": "fell_for_it", "label": "Enter my UPI PIN so Rs. 4,500 enters my account"},
                {"action": "ignored", "label": "Ask the buyer to send a larger collect request"},
                {"action": "reported", "label": "Decline immediately and report — collect requests debit money"},
            ],
            "explanation": "Approving a UPI collect request with your PIN always sends money out, never receives it.",
        },
        "beginner",
        20,
    ),
    (
        "qr-code-scams",
        "Second-Hand Sofa Buyer QR Trap",
        "An online marketplace buyer insists you scan a QR code to receive your advance payment.",
        {
            "channel": "WhatsApp Chat",
            "sender": "Fictional Buyer (+91-90000-00001)",
            "fictional_message": "I am sending Rs. 8,500 advance for your sofa. I sent a merchant QR code — scan it and enter your UPI PIN to receive the amount.",
            "choices": [
                {"action": "fell_for_it", "label": "Scan the QR code and enter my UPI PIN"},
                {"action": "ignored", "label": "Ask them to resend a clearer QR image"},
                {"action": "reported", "label": "Refuse and report — scanning a QR + PIN only sends money"},
            ],
            "explanation": "You never scan a QR code or enter your UPI PIN to receive money.",
        },
        "beginner",
        20,
    ),
    (
        "otp-theft",
        "Fake Bank Card Block Prevention Call",
        "Caller claims an unauthorized charge is happening and asks for the 6-digit OTP to cancel it.",
        {
            "channel": "Voice Call",
            "sender": "Fictional Caller ('DemoBank Fraud Desk')",
            "fictional_message": "Sir, Rs. 29,999 is leaving your card right now! Read me the 6-digit OTP that just arrived so I can block the transaction.",
            "choices": [
                {"action": "fell_for_it", "label": "Read the 6-digit OTP aloud quickly"},
                {"action": "ignored", "label": "Give only the first 4 digits of the OTP"},
                {"action": "reported", "label": "Hang up, never share OTP, and call the number printed on my card"},
            ],
            "explanation": "Sharing that OTP is what authorizes the Rs. 29,999 debit; real bank teams never ask for OTPs.",
        },
        "beginner",
        20,
    ),
    (
        "phishing-sms",
        "Fake Traffic Challan Shortened Link SMS",
        "SMS warns of unpaid e-Challan court notice with a shortened URL.",
        {
            "channel": "SMS",
            "sender": "JD-CHALLN",
            "fictional_message": "Fictional Alert: Pending Traffic Challan No. 99812. Pay Rs. 500 today or license will be suspended: http://tinyurl.com/demo-challan-pay",
            "choices": [
                {"action": "fell_for_it", "label": "Click the shortened link and enter debit card details"},
                {"action": "ignored", "label": "Forward the link to friends to see if it opens"},
                {"action": "reported", "label": "Do not click; verify independently on the official Parivahan portal and report"},
            ],
            "explanation": "Shortened URLs in urgent penalty SMS messages frequently lead to fake payment portals or malware APKs.",
        },
        "beginner",
        20,
    ),
    (
        "phishing-emails",
        "Spoofed College/Bank Mailbox Expiry Email",
        "Email demands immediate login via a button or account will be closed in 2 hours.",
        {
            "channel": "Email",
            "sender": "security@demobank-alert-verify.example",
            "fictional_message": "Dear Valued User, your account security certificate expires today. Click [Verify Password Now] within 2 hours to prevent permanent lock.",
            "choices": [
                {"action": "fell_for_it", "label": "Click the button and type my email/bank password"},
                {"action": "ignored", "label": "Reply to the email asking if it is genuine"},
                {"action": "reported", "label": "Inspect sender domain, avoid clicking, and report as phishing"},
            ],
            "explanation": "Spoofed domains and urgent countdown warnings are classic email phishing markers.",
        },
        "intermediate",
        25,
    ),
    (
        "fake-job-offers",
        "Prepaid Task Job Offer on Messaging App",
        "Recruiter promises high daily earnings after depositing funds into a merchant wallet.",
        {
            "channel": "Messaging App",
            "sender": "Fictional HR Coordinator",
            "fictional_message": "Earn Rs. 3,000 daily rating products from home! Complete 3 tasks and deposit Rs. 3,000 into the merchant wallet to unlock Rs. 4,500 payout.",
            "choices": [
                {"action": "fell_for_it", "label": "Deposit Rs. 3,000 to unlock the payout"},
                {"action": "ignored", "label": "Send my Aadhaar and bank copy to waive the deposit"},
                {"action": "reported", "label": "Exit and report — genuine jobs never require workers to deposit money"},
            ],
            "explanation": "Prepaid task scams pay tiny initial rewards to lure victims into larger irreversible deposits.",
        },
        "beginner",
        20,
    ),
    (
        "kyc-update-scams",
        "Urgent Bank KYC Suspension SMS",
        "Text message threatens immediate account freeze unless KYC is updated via link.",
        {
            "channel": "SMS",
            "sender": "VK-BANKKY",
            "fictional_message": "ALERT: Your DemoBank account will be frozen tonight due to pending KYC. Update PAN & OTP at http://bit.ly/demokyc-verify.",
            "choices": [
                {"action": "fell_for_it", "label": "Open the link and submit PAN + OTP"},
                {"action": "ignored", "label": "Reply with my customer ID"},
                {"action": "reported", "label": "Ignore link, check inside official bank app, and report phishing SMS"},
            ],
            "explanation": "Legitimate banks never threaten overnight blocking via shortened URLs or request OTPs for KYC.",
        },
        "beginner",
        20,
    ),
    (
        "fake-customer-care",
        "Unverified Search Listing Helpline Trap",
        "After searching online for a wallet refund helpline, the agent asks you to install a support app.",
        {
            "channel": "Phone Call",
            "sender": "Unverified Online Helpline Listing",
            "fictional_message": "Welcome to Support Desk! To refund your failed Rs. 1,200 ticket, open Play Store, install QuickSupport, and share the 9-digit session ID.",
            "choices": [
                {"action": "fell_for_it", "label": "Install QuickSupport and share the 9-digit session ID"},
                {"action": "ignored", "label": "Pay Rs. 10 verification charge via their UPI ID"},
                {"action": "reported", "label": "Hang up and report — always use Help inside the official app"},
            ],
            "explanation": "Scammers plant fake helpline numbers online and then use remote-access tools to drain accounts.",
        },
        "intermediate",
        25,
    ),
    (
        "social-media-impersonation",
        "Friend's Cloned Profile Urgent Loan Request",
        "A profile with your friend's photo asks for an urgent hospital transfer and refuses voice calls.",
        {
            "channel": "Social Media DM",
            "sender": "Fictional Cloned Account (Rohan_K_992)",
            "fictional_message": "Hey, urgent medical emergency! My phone mic isn't working so don't call — please UPI Rs. 6,000 to this nurse's ID right now, I'll return tonight!",
            "choices": [
                {"action": "fell_for_it", "label": "Transfer Rs. 6,000 right away to help my friend"},
                {"action": "ignored", "label": "Send Rs. 2,000 first without verifying"},
                {"action": "reported", "label": "Call my friend on their real voice number first and report the fake profile"},
            ],
            "explanation": "Profile cloning uses stolen photos and refuses voice calls so you cannot verify identity.",
        },
        "beginner",
        20,
    ),
    (
        "account-takeover",
        "WhatsApp 6-Digit Verification Code Trap",
        "An acquaintance messages saying they accidentally sent their login code to your SMS.",
        {
            "channel": "Chat Message",
            "sender": "Compromised Contact Account",
            "fictional_message": "Oops! I accidentally typed your phone number while resetting WhatsApp. Can you send me the 6-digit SMS code you just got?",
            "choices": [
                {"action": "fell_for_it", "label": "Forward the 6-digit SMS code to help them"},
                {"action": "ignored", "label": "Read only the first 3 digits"},
                {"action": "reported", "label": "Refuse to share the code, keep Two-Step Verification enabled, and report"},
            ],
            "explanation": "That SMS code is for YOUR account; forwarding it hands your messaging account to attackers.",
        },
        "intermediate",
        25,
    ),
    (
        "online-shopping-fraud",
        "90% Off Flagship Phone Ad with Countdown",
        "Ad offers an Rs. 80,000 phone for Rs. 5,999 with prepaid-only UPI payment and a 15-minute timer.",
        {
            "channel": "Fake Store Website",
            "sender": "fictional-mega-deals.example",
            "fictional_message": "FLASH SALE: Latest Pro Smartphone at Rs. 5,999! Offer expires in 09:42! Prepaid UPI only — no Cash on Delivery.",
            "choices": [
                {"action": "fell_for_it", "label": "Pay Rs. 5,999 via UPI before the timer runs out"},
                {"action": "ignored", "label": "Enter my debit card CVV to reserve the deal"},
                {"action": "reported", "label": "Close the page and report — unrealistic pricing + fake timers signal fraud"},
            ],
            "explanation": "Fake shopping portals combine impossible discounts, urgency timers, and prepaid-only checkouts.",
        },
        "beginner",
        20,
    ),
    (
        "investment-scams",
        "Guaranteed Weekly Crypto/Stock Returns Group",
        "VIP trading group shows fake profit charts and asks for a 20% release fee to withdraw.",
        {
            "channel": "Group Chat + Fake App",
            "sender": "Fictional 'Mentor Advisor'",
            "fictional_message": "Your DemoTrade balance grew from Rs. 10,000 to Rs. 95,000 in 5 days! Pay Rs. 19,000 tax release fee via UPI to unlock your withdrawal.",
            "choices": [
                {"action": "fell_for_it", "label": "Transfer Rs. 19,000 to unlock the Rs. 95,000 payout"},
                {"action": "ignored", "label": "Install an updated APK they sent to bypass tax"},
                {"action": "reported", "label": "Stop immediately and report — fake trading dashboards invent profits to trap fees"},
            ],
            "explanation": "Fake investment apps fabricate profit balances and demand endless tax/release fees.",
        },
        "intermediate",
        25,
    ),
    (
        "digital-arrest-scams",
        "Fake Courier & Police 'Digital Arrest' Video Call",
        "Uniformed caller claims your Aadhaar was linked to illegal parcels and demands an escrow transfer.",
        {
            "channel": "Video Call",
            "sender": "Fictional 'Officer' (Unknown Number)",
            "fictional_message": "This is Cyber Crime Headquarters. Stay on camera under 'Digital Arrest' and do not tell family. Transfer Rs. 50,000 to RBI verification account immediately.",
            "choices": [
                {"action": "fell_for_it", "label": "Stay on video call and transfer Rs. 50,000"},
                {"action": "ignored", "label": "Send my Aadhaar & bank passbook photos to prove innocence"},
                {"action": "reported", "label": "Disconnect immediately — 'Digital Arrest' is fake; report at 1930"},
            ],
            "explanation": "Indian law enforcement never conducts 'digital arrests' or collects clearance money over video calls.",
        },
        "intermediate",
        30,
    ),
    (
        "remote-access-scams",
        "Electricity Disconnection + Screen-Share Call",
        "Caller threatens power cut tonight and asks you to install a remote-access app to update your receipt.",
        {
            "channel": "Phone Call",
            "sender": "Fictional Electricity Support",
            "fictional_message": "Power will be cut at 9:30 PM due to unverified bill. Install AnyDesk now and share the 9-digit code so I can update your meter record.",
            "choices": [
                {"action": "fell_for_it", "label": "Install AnyDesk and share the 9-digit session code"},
                {"action": "ignored", "label": "Open my bank app while screen sharing so they verify payment"},
                {"action": "reported", "label": "Refuse remote apps, check bill on official utility app, and report"},
            ],
            "explanation": "Remote-access apps let attackers observe your screen, intercept OTPs, and drain bank accounts.",
        },
        "intermediate",
        25,
    ),
    (
        "identity-theft",
        "Free Wi-Fi / Lottery Form Demanding Aadhaar & PAN Photos",
        "An unverified contest website asks for unmasked Aadhaar, PAN, and selfie uploads to claim a gift.",
        {
            "channel": "Web Form",
            "sender": "fictional-reward-claim.example",
            "fictional_message": "Claim your free tablet! Upload front/back photos of your Aadhaar, PAN card, and bank passbook to verify eligibility.",
            "choices": [
                {"action": "fell_for_it", "label": "Upload clear photos of Aadhaar, PAN, and passbook"},
                {"action": "ignored", "label": "Email the documents instead of uploading on the web form"},
                {"action": "reported", "label": "Refuse and report — never share full ID documents with unverified portals"},
            ],
            "explanation": "Collected ID photos are used to open fraudulent loans, mule accounts, or unauthorized SIM cards.",
        },
        "intermediate",
        25,
    ),
    (
        "password-security",
        "Shared Cybercafe Browser Password Prompt",
        "You logged into email on a public computer and the browser asks 'Save password for next time?'.",
        {
            "channel": "Public Computer Browser",
            "sender": "Shared PC Terminal",
            "fictional_message": "Browser Prompt: 'Would you like to save your password for quick sign-in on this shared lab computer?'",
            "choices": [
                {"action": "fell_for_it", "label": "Click 'Save' and close the window without signing out"},
                {"action": "ignored", "label": "Use the same simple password on my bank account too"},
                {"action": "reported", "label": "Choose 'Never', sign out completely, and use unique passwords + 2FA"},
            ],
            "explanation": "Saving passwords on shared computers exposes accounts to the next user; unique passwords + 2FA protect you.",
        },
        "beginner",
        20,
    ),
    (
        "sim-swap-fraud",
        "Sudden 'No Service' Following Suspicious Missed Calls",
        "Your phone loses cellular signal completely in a normal coverage zone after strange carrier prompts.",
        {
            "channel": "Mobile Carrier Signal",
            "sender": "Device Network Status",
            "fictional_message": "Device Status: 'No Service / SIM Not Provisioned' for 2 hours even though family members nearby have full 5G signal, and you never requested a SIM upgrade.",
            "choices": [
                {"action": "fell_for_it", "label": "Ignore it for 3 days until signal comes back"},
                {"action": "ignored", "label": "Reply with my SIM serial number to an unknown caller"},
                {"action": "reported", "label": "Call telecom operator & bank immediately from another phone and report potential SIM swap"},
            ],
            "explanation": "Sudden unexplained loss of mobile signal is a major warning sign of SIM swap fraud targeting OTPs.",
        },
        "advanced",
        35,
    ),
    (
        "gaming-scams",
        "Free In-Game Diamonds Login Generator",
        "Link inside gaming chat promises 5,000 free coins if you sign in with your main Google/game password.",
        {
            "channel": "Gaming Chat Link",
            "sender": "Fictional Player (FreeCoinsVIP)",
            "fictional_message": "Hey! Visit demo-freecoins-game.example and sign in with your Google/Game email & password to receive 5,000 free diamonds instantly!",
            "choices": [
                {"action": "fell_for_it", "label": "Log in with my main Google password to get free coins"},
                {"action": "ignored", "label": "Download the modded APK file they attached instead"},
                {"action": "reported", "label": "Avoid third-party coin generators/APKs, enable 2FA, and report"},
            ],
            "explanation": "Free currency sites steal game and Google logins or bundle malware inside modded APKs.",
        },
        "beginner",
        20,
    ),
    (
        "fake-loan-apps",
        "WhatsApp APK Instant Loan App Requesting Contacts & Gallery",
        "An unverified loan APK asks for full access to your contacts, SMS, and gallery before showing loan terms.",
        {
            "channel": "Android APK Permission Prompt",
            "sender": "Fictional Instant Cash APK",
            "fictional_message": "Install FastCashLoan.apk from chat link! Allow access to Contacts, SMS, Call Logs, and Photo Gallery to unlock 5-minute approval.",
            "choices": [
                {"action": "fell_for_it", "label": "Install the APK and grant Contacts + Photo Gallery access"},
                {"action": "ignored", "label": "Pay Rs. 1,500 'processing fee' via UPI before loan approval"},
                {"action": "reported", "label": "Decline and report — sideloaded loan APKs harvest contacts for extortion"},
            ],
            "explanation": "Predatory loan apps abuse contact/photo permissions for blackmail; use only RBI-regulated lenders.",
        },
        "intermediate",
        25,
    ),
    (
        "romance-scams",
        "Online Friend's Customs Gift Parcel Fee Demand",
        "An online contact claims they mailed an expensive gift parcel and a 'customs officer' asks for clearance fees.",
        {
            "channel": "Chat + Phone Call",
            "sender": "Fictional 'Airport Customs Agent'",
            "fictional_message": "Your foreign friend sent you a laptop and cash parcel! Pay Rs. 24,500 customs clearance fee via UPI today or face legal seizure.",
            "choices": [
                {"action": "fell_for_it", "label": "Transfer Rs. 24,500 via UPI to release the parcel"},
                {"action": "ignored", "label": "Share my debit card details to cover customs tax"},
                {"action": "reported", "label": "Block and report — Indian Customs never collects clearance fees via personal UPI"},
            ],
            "explanation": "Fake gift parcel + customs fee demands are classic advance-fee romance/impersonation scams.",
        },
        "intermediate",
        25,
    ),
]

# Localized category names & structured educational summary blocks for Telugu, Hindi, and Kannada
MODULE_TRANSLATIONS: dict[str, dict[str, dict[str, str]]] = {
    "te": {
        "title_prefix": "అవగాహన & రక్షణ:",
        "what_label": "ఇది ఏ రకమైన మోసం?",
        "how_label": "మోసగాళ్లు దీన్ని ఎలా చేస్తారు?",
        "example_label": "నమూనా ఉదాహరణ",
        "warning_1": "అనవసరమైన తొందరపాటు లేదా ఖాతా బ్లాక్ అవుతుందనే భయం",
        "warning_2": "OTP, UPI PIN, CVV లేదా పాస్‌వర్డ్ అడగడం",
        "warning_3": "అనుమానాస్పద సంక్షిప్త లింక్‌లు లేదా అనధికారిక యాప్‌లు",
        "tactics": "భయం, ఆశ మరియు తొందరపాటు సృష్టించి ఆలోచించకుండా చర్య తీసుకునేలా చేస్తారు.",
        "protect_1": "ఎవరికీ OTP, UPI PIN, CVV లేదా పాస్‌వర్డ్ చెప్పకండి.",
        "protect_2": "బ్యాంక్ యాప్ లేదా కార్డ్ వెనుక ఉన్న అధికారిక నంబర్ ద్వారా మాత్రమే నిర్ధారించుకోండి.",
        "protect_3": "అపరిచిత లింక్‌లు క్లిక్ చేయకండి మరియు AnyDesk/APK యాప్‌లు ఇన్‌స్టాల్ చేయకండి.",
        "victim_1": "వెంటనే జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కు కాల్ చేయండి.",
        "victim_2": "https://cybercrime.gov.in/ లో ఫిర్యాదు నమోదు చేయండి.",
        "victim_3": "మీ బ్యాంక్ అధికారిక నంబర్‌కు కాల్ చేసి కార్డ్/ఖాతాను నిలిపివేయండి.",
        "victim_4": "లావాదేవీ ID, UTR నంబర్ మరియు స్క్రీన్‌షాట్లను భద్రపరచండి.",
    },
    "hi": {
        "title_prefix": "समझें और बचें:",
        "what_label": "यह धोखाधड़ी क्या है?",
        "how_label": "धोखेबाज इसे कैसे अंजाम देते हैं?",
        "example_label": "काल्पनिक उदाहरण",
        "warning_1": "तुरंत कार्रवाई की झूठी तात्कालिकता या खाता बंद होने की धमकी",
        "warning_2": "OTP, UPI PIN, CVV या पासवर्ड मांगना",
        "warning_3": "संदिग्ध छोटे लिंक या अनजान APK/स्क्रीन-शेयरिंग ऐप",
        "tactics": "ठग डर, लालच या जल्दबाजी का दबाव डालकर पीड़ित को जांच करने से रोकते हैं।",
        "protect_1": "किसी के साथ भी OTP, UPI PIN, CVV या पासवर्ड साझा न करें।",
        "protect_2": "केवल आधिकारिक बैंक ऐप या कार्ड पर छपे नंबर से ही सत्यापन करें।",
        "protect_3": "अनजान लिंक पर क्लिक न करें और रिमोट-एक्सेस ऐप इंस्टॉल न करें।",
        "victim_1": "तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें।",
        "victim_2": "https://cybercrime.gov.in/ पर पूरी जानकारी के साथ शिकायत दर्ज करें।",
        "victim_3": "कार्ड या खाता ब्लॉक कराने के लिए तुरंत अपने बैंक के आधिकारिक चैनल से संपर्क करें।",
        "victim_4": "ट्रांजेक्शन ID, UTR नंबर, SMS और स्क्रीनशॉट सुरक्षित रखें।",
    },
    "kn": {
        "title_prefix": "ತಿಳಿಯಿರಿ ಮತ್ತು ರಕ್ಷಿಸಿಕೊಳ್ಳಿ:",
        "what_label": "ಈ ವಂಚನೆ ಎಂದರೇನು?",
        "how_label": "ವಂಚಕರು ಇದನ್ನು ಹೇಗೆ ಮಾಡುತ್ತಾರೆ?",
        "example_label": "ಕಾಲ್ಪನಿಕ ಉದಾಹರಣೆ",
        "warning_1": "ತುರ್ತು ಒತ್ತಡ ಅಥವಾ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುವ ಬೆದರಿಕೆ",
        "warning_2": "OTP, UPI PIN, CVV ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದು",
        "warning_3": "ಅನುಮಾನಾಸ್ಪದ ಚಿಕ್ಕ ಲಿಂಕ್‌ಗಳು ಅಥವಾ ಅನಧಿಕೃತ ಆ್ಯಪ್‌ಗಳು",
        "tactics": "ಭಯ, ಆಸೆ ಅಥವಾ ಅವಸರವನ್ನು ಹುಟ್ಟಿಸಿ ಪರಿಶೀಲಿಸದಂತೆ ಮಾಡುತ್ತಾರೆ.",
        "protect_1": "ಯಾರೊಂದಿಗೂ OTP, UPI PIN, CVV ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
        "protect_2": "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ಅಥವಾ ಕಾರ್ಡ್ ಹಿಂಭಾಗದ ಸಂಖ್ಯೆಯ ಮೂಲಕ ಮಾತ್ರ ಪರಿಶೀಲಿಸಿ.",
        "protect_3": "ಅಪರಿಚಿತ ಲಿಂಕ್‌ಗಳನ್ನು ಒತ್ತಬೇಡಿ ಮತ್ತು ರಿಮೋಟ್-ಆ್ಯಕ್ಸೆಸ್ ಆ್ಯಪ್‌ಗಳನ್ನು ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ.",
        "victim_1": "ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.",
        "victim_2": "https://cybercrime.gov.in/ ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.",
        "victim_3": "ಕಾರ್ಡ್ ಅಥವಾ ಖಾತೆಯನ್ನು ತಡೆಹಿಡಿಯಲು ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.",
        "victim_4": "ವಹಿವಾಟು ID, UTR ಸಂಖ್ಯೆ ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳನ್ನು ಉಳಿಸಿ.",
    },
}

CATEGORY_LOCALIZED_NAMES: dict[str, dict[str, str]] = {
    "upi-fraud": {"te": "UPI మోసాలు", "hi": "UPI धोखाधड़ी", "kn": "UPI ವಂಚನೆ"},
    "qr-code-scams": {"te": "QR కోడ్ మోసాలు", "hi": "QR कोड स्कैम", "kn": "QR ಕೋಡ್ ವಂಚನೆ"},
    "otp-theft": {"te": "OTP దొంగతనం", "hi": "OTP चोरी", "kn": "OTP ಕಳ್ಳತನ"},
    "phishing-sms": {"te": "ఫిషింగ్ SMS మోసాలు", "hi": "फ़िशिंग SMS", "kn": "ಫಿಶಿಂಗ್ SMS ವಂಚನೆ"},
    "phishing-emails": {"te": "ఫిషింగ్ ఇమెయిల్ మోసాలు", "hi": "फ़िशिंग ईमेल", "kn": "ಫಿಶಿಂಗ್ ಇಮೇಲ್ ವಂಚನೆ"},
    "fake-job-offers": {"te": "నకిలీ ఉద్యోగ ఆఫర్లు", "hi": "नकली नौकरी के प्रस्ताव", "kn": "ನಕಲಿ ಉದ್ಯೋಗ ಆಫರ್‌ಗಳು"},
    "kyc-update-scams": {"te": "KYC అప్‌డేట్ మోసాలు", "hi": "KYC अपडेट स्कैम", "kn": "KYC ಅಪ್‌ಡೇಟ್ ವಂಚನೆ"},
    "fake-customer-care": {"te": "నకిలీ కస్టమర్ కేర్ నంబర్లు", "hi": "नकली कस्टमर केयर नंबर", "kn": "ನಕಲಿ ಕಸ್ಟಮರ್ ಕೇರ್ ಸಂಖ್ಯೆಗಳು"},
    "social-media-impersonation": {"te": "సోషల్ మీడియా నకిలీ ఖాతాలు", "hi": "सोशल मीडिया नकली प्रोफ़ाइल", "kn": "ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ನಕಲಿ ಖಾತೆಗಳು"},
    "account-takeover": {"te": "ఖాతా హైజాక్ మోసాలు", "hi": "अकाउंट टेकओवर", "kn": "ಖಾತೆ ಹೈಜಾಕ್ ವಂಚನೆ"},
    "online-shopping-fraud": {"te": "ఆన్‌లైన్ షాపింగ్ మోసాలు", "hi": "ऑनलाइन शॉपिंग धोखाधड़ी", "kn": "ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ವಂಚನೆ"},
    "investment-scams": {"te": "పెట్టుబడి & ట్రేడింగ్ మోసాలు", "hi": "निवेश और ट्रेडिंग स्कैम", "kn": "ಹೂಡಿಕೆ ಮತ್ತು ಟ್ರೇಡಿಂಗ್ ವಂಚನೆ"},
    "digital-arrest-scams": {"te": "డిజిటల్ అరెస్ట్ మోసాలు", "hi": "डिजिटल अरेस्ट स्कैम", "kn": "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್ ವಂಚನೆ"},
    "remote-access-scams": {"te": "రిమోట్ యాక్సెస్ యాప్ మోసాలు", "hi": "रिमोट-एक्सेस ऐप स्कैम", "kn": "ರಿಮೋಟ್-ಆ್ಯಕ್ಸೆಸ್ ಆ್ಯಪ್ ವಂಚನೆ"},
    "identity-theft": {"te": "గుర్తింపు కార్డుల దుర్వినియోగం", "hi": "पहचान चोरी (Identity Theft)", "kn": "ಗುರುತಿನ ಕಳ್ಳತನ"},
    "password-security": {"te": "పాస్‌వర్డ్ & 2FA భద్రత", "hi": "पासवर्ड और 2FA सुरक्षा", "kn": "ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು 2FA ಸುರಕ್ಷತೆ"},
    "sim-swap-fraud": {"te": "సిమ్ స్వాప్ మోసాలు", "hi": "सिम स्वैप धोखाधड़ी", "kn": "ಸಿಮ್ ಸ್ವಾಪ್ ವಂಚನೆ"},
    "gaming-scams": {"te": "గేమింగ్ మోసాలు", "hi": "गेमिंग स्कैम", "kn": "ಗೇಮಿಂಗ್ ವಂಚನೆ"},
    "fake-loan-apps": {"te": "నకిలీ లోన్ యాప్‌లు", "hi": "नकली लोन ऐप्स", "kn": "ನಕಲಿ ಸಾಲದ ಆ್ಯಪ್‌ಗಳು"},
    "romance-scams": {"te": "ఆన్‌లైన్ పరిచయ & రొమాన్స్ మోసాలు", "hi": "ऑनलाइन इम्परसनेशन और रोमांस स्कैम", "kn": "ಆನ್‌ಲೈನ್ ರೊಮ್ಯಾನ್ಸ್ ಮತ್ತು ವೇಷಧಾರಣೆ ವಂಚನೆ"},
}


def build_localized_module_content(lang: str, slug: str, en_name: str, en_desc: str) -> tuple[str, str]:
    """Build localized title and structured 7-section module JSON for te/hi/kn."""
    from app.database.category_module_i18n import CATEGORY_DESCRIPTIONS_I18N, MODULE_DETAIL_I18N

    pack = MODULE_TRANSLATIONS[lang]
    local_name = CATEGORY_LOCALIZED_NAMES.get(slug, {}).get(lang, en_name)
    local_desc = CATEGORY_DESCRIPTIONS_I18N.get(slug, {}).get(lang, en_desc)
    detail = MODULE_DETAIL_I18N.get(slug, {}).get(lang, {})
    title = f"{pack['title_prefix']} {local_name}"
    payload = json.dumps(
        {
            "what_is_this_scam": detail.get("what") or f"{local_name}: {local_desc}",
            "how_does_it_work": detail.get("how") or local_desc,
            "realistic_example": detail.get("example") or f"{pack['example_label']}: {local_desc}",
            "warning_signs": [pack["warning_1"], pack["warning_2"], pack["warning_3"]],
            "manipulation_tactics": pack["tactics"],
            "protection_steps": [pack["protect_1"], pack["protect_2"], pack["protect_3"]],
            "victim_steps": [pack["victim_1"], pack["victim_2"], pack["victim_3"], pack["victim_4"]],
        },
        ensure_ascii=False,
    )
    return title, payload
