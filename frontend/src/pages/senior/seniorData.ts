import type { SupportedLanguage } from '../../types/common';

export interface SeniorSituationItem {
  id: string;
  iconName: 'key' | 'qr' | 'ban' | 'download' | 'wallet' | 'shield' | 'link' | 'send';
  titles: Record<SupportedLanguage, string>;
  summary: Record<SupportedLanguage, string>;
  steps: Record<SupportedLanguage, string[]>;
  warning: Record<SupportedLanguage, string>;
}

export const SENIOR_SITUATIONS: SeniorSituationItem[] = [
  {
    id: 'otp-request',
    iconName: 'key',
    titles: {
      en: 'Someone is asking me for an OTP',
      te: 'ఎవరైనా నా OTP అడుగుతున్నారు',
      hi: 'कोई मुझसे मेरा OTP मांग रहा है',
      kn: 'ಯಾರೋ ನನ್ನ OTP ಕೇಳುತ್ತಿದ್ದಾರೆ',
    },
    summary: {
      en: 'Never read or forward any OTP number to anyone on a call or message.',
      te: 'ఫోన్ కాల్ లేదా మెసేಜ್‌లో ఎవరికీ OTP నంబర్ చెప్పకండి.',
      hi: 'फोन कॉल या संदेश पर किसी को भी अपना OTP नंबर न बताएं।',
      kn: 'ಕರೆ ಅಥವಾ ಸಂದೇಶದಲ್ಲಿ ಯಾರಿಗೂ OTP ಸಂಖ್ಯೆಯನ್ನು ಹೇಳಬೇಡಿ.',
    },
    steps: {
      en: [
        'Stop talking and hang up the phone immediately.',
        'Do NOT read out the 4-digit or 6-digit SMS code.',
        'Real bank staff never ask for your OTP, PIN, or CVV.',
        'If you already shared the OTP, call 1930 and your bank right away.',
      ],
      te: [
        'వెంటనే ఫోన్ కాల్ కట్ చేయండి.',
        'SMS లో వచ్చిన 4 లేదా 6 అంకెల OTP కోడ్ చెప్పకండి.',
        'నిజమైన బ్యాంక్ సిబ్బంది ఎప్పుడూ OTP లేదా PIN అడగరు.',
        'మీరు ఇప్పటికే OTP చెబితే వెంటనే 1930 మరియు మీ బ్యాంక్‌కు కాల్ చేయండి.',
      ],
      hi: [
        'तुरंत फोन कॉल काट दें।',
        'SMS में आया 4 या 6 अंकों का OTP किसी को न बताएं।',
        'असली बैंक कर्मचारी कभी भी OTP या PIN नहीं पूछते।',
        'यदि आप पहले ही OTP बता चुके हैं, तो तुरंत 1930 और अपने बैंक को कॉल करें।',
      ],
      kn: [
        'ತಕ್ಷಣ ಫೋನ್ ಕರೆಯನ್ನು ಕಟ್ ಮಾಡಿ.',
        'SMS ನಲ್ಲಿ ಬಂದ 4 ಅಥವಾ 6 ಅಂಕಿಯ OTP ಕೋಡ್ ಹೇಳಬೇಡಿ.',
        'ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಸಿಬ್ಬಂದಿ ಎಂದಿಗೂ OTP ಅಥವಾ PIN ಕೇಳುವುದಿಲ್ಲ.',
        'ನೀವು ಈಗಾಗಲೇ OTP ಹಂಚಿಕೊಂಡಿದ್ದರೆ ತಕ್ಷಣ 1930 ಮತ್ತು ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ಗೆ ಕರೆ ಮಾಡಿ.',
      ],
    },
    warning: {
      en: 'Sharing an OTP lets strangers take money from your account.',
      te: 'OTP చెబితే మోసగాళ్లు మీ ఖాతా నుండి డబ్బు తీసుకోగలರು.',
      hi: 'OTP बताने से ठग आपके खाते से पैसे निकाल सकते हैं।',
      kn: 'OTP ಹಂಚಿಕೊಂಡರೆ ವಂಚಕರು ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ತೆಗೆಯಬಹುದು.',
    },
  },
  {
    id: 'qr-code',
    iconName: 'qr',
    titles: {
      en: 'Someone asks me to scan a QR code',
      te: 'ఎవరైనా QR కోడ్ స్కాన్ చేయమని అడుగుతున్నారు',
      hi: 'कोई मुझसे QR कोड स्कैन करने को कह रहा है',
      kn: 'ಯಾರೋ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಹೇಳುತ್ತಿದ್ದಾರೆ',
    },
    summary: {
      en: 'You only scan a QR code to PAY money — never to receive money.',
      te: 'QR కోడ్ స్కాన్ చేయడం డబ్బు పంపడానికి మాత్రమే — డబ్బు తీసుకోవడానికి కాదు.',
      hi: 'QR कोड स्कैन केवल पैसे भेजने के लिए होता है — पैसे लेने के लिए कभी नहीं।',
      kn: 'QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಹಣ ಕಳುಹಿಸಲು ಮಾತ್ರ — ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ ಅಲ್ಲ.',
    },
    steps: {
      en: [
        'Do NOT open your payment app camera to scan their QR code.',
        'Do NOT enter your UPI PIN when someone claims they are sending you money.',
        'To receive money, the sender pays you — you do nothing.',
      ],
      te: [
        'వారి QR కోడ్ స్కాన్ చేయడానికి మీ పేమెంట్ యాప్ కెమెరా తెరవకండి.',
        'డబ్బు వస్తుందని చెప్పి UPI PIN ఎంటర్ చేయమంటే చేయకండి.',
        'డబ్బు పొందడానికి మీరు ఏ కోడ్ స్కాన్ చేయాల్సిన అవసరం లేదు.',
      ],
      hi: [
        'उनका QR कोड स्कैन करने के लिए अपना पेमेंट ऐप न खोलें।',
        'पैसे मिलने के नाम पर कभी भी अपना UPI PIN न डालें।',
        'पैसे प्राप्त करने के लिए आपको कुछ भी स्कैन करने की जरूरत नहीं होती।',
      ],
      kn: [
        'ಅವರ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ನಿಮ್ಮ ಪೇಮೆಂಟ್ ಆ್ಯಪ್ ತೆರೆಯಬೇಡಿ.',
        'ಹಣ ಬರುತ್ತದೆ ಎಂದು ಹೇಳಿ UPI PIN ಹಾಕಲು ಹೇಳಿದರೆ ಹಾಕಬೇಡಿ.',
        'ಹಣ ಪಡೆಯಲು ನೀವು ಯಾವುದೇ ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಕಾಗಿಲ್ಲ.',
      ],
    },
    warning: {
      en: 'Scanning a QR code and entering your PIN always sends money out.',
      te: 'QR స్కాన్ చేసి PIN ఎంటర్ చేస్తే మీ డబ్బు బయటకు పోతుంది.',
      hi: 'QR स्कैन करके PIN डालने से हमेशा आपके खाते से पैसे कटते हैं।',
      kn: 'QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೋಗುತ್ತದೆ.',
    },
  },
  {
    id: 'bank-block',
    iconName: 'ban',
    titles: {
      en: 'Someone says my bank account will be blocked',
      te: 'నా బ్యాంక్ ఖాతా బ్లాక్ అవుతుందని చెప్తున్నారు',
      hi: 'कोई कह रहा है मेरा बैंक खाता बंद हो जाएगा',
      kn: 'ನನ್ನ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ ಎಂದು ಹೇಳುತ್ತಿದ್ದಾರೆ',
    },
    summary: {
      en: 'Scammers use fear about KYC or account blocking to make you rush.',
      te: 'భయపెట్టి త్వరగా తప్పు చేయించడమే మోసగాళ్ల ఉద్దేశం.',
      hi: 'खाता बंद होने या KYC का डर दिखाना ठगों की आम चाल है।',
      kn: 'ಖಾತೆ ಬ್ಲಾಕ್ ಅಥವಾ KYC ಭಯ ಹುಟ್ಟಿಸುವುದು ವಂಚಕರ ತಂತ್ರವಾಗಿದೆ.',
    },
    steps: {
      en: [
        'Do NOT click any link sent inside the SMS or WhatsApp message.',
        'Close the message calmly.',
        'Visit your nearest bank branch or call the number printed on your passbook.',
      ],
      te: [
        'SMS లేదా WhatsApp లో వచ్చిన లింక్‌పై క్లిక్ చేయకండి.',
        'ప్రశాంతంగా ఆ సందేశాన్ని మూసివేయండి.',
        'మీ బ్యాంక్ బ్రాంచ్‌కు వెళ్లండి లేదా పాస్‌బుక్‌పై ఉన్న నంబర్‌కు కాల్ చేయండి.',
      ],
      hi: [
        'SMS या WhatsApp में भेजे गए किसी भी लिंक पर क्लिक न करें।',
        'शांत रहें और संदेश को बंद कर दें।',
        'अपनी बैंक शाखा जाएं या पासबुक पर लिखे नंबर पर ही बात करें।',
      ],
      kn: [
        'SMS ಅಥವಾ WhatsApp ನಲ್ಲಿ ಬಂದ ಯಾವುದೇ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ.',
        'ಶಾಂತವಾಗಿ ಆ ಸಂದೇಶವನ್ನು ಮುಚ್ಚಿ.',
        'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆಗೆ ಭೇಟಿ ನೀಡಿ ಅಥವಾ ಪಾಸ್‌ಬುಕ್‌ನಲ್ಲಿರುವ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.',
      ],
    },
    warning: {
      en: 'Banks never block accounts through random SMS links.',
      te: 'బ్యాంకులు ఎప్పుడూ అపరిచిత SMS లింక్‌ల ద్వారా ఖాతాలను బ్లాక్ చేయవు.',
      hi: 'बैंक कभी भी अनजान SMS लिंक के जरिए खाता बंद नहीं करते।',
      kn: 'ಬ್ಯಾಂಕ್‌ಗಳು ಎಂದಿಗೂ ಅಪರಿಚಿತ SMS ಲಿಂಕ್ ಮೂಲಕ ಖಾತೆ ಬ್ಲಾಕ್ ಮಾಡುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'install-app',
    iconName: 'download',
    titles: {
      en: 'Someone asks me to install an app',
      te: 'ఎవరైనా ఒక యాప్ ఇన్‌స్టాల్ చేయమని చెప్తున్నారు',
      hi: 'कोई मुझसे कोई ऐप इंस्टॉल करने को कह रहा है',
      kn: 'ಯಾರೋ ಒಂದು ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಹೇಳುತ್ತಿದ್ದಾರೆ',
    },
    summary: {
      en: 'Never install AnyDesk, TeamViewer, QuickSupport, or APK files sent on chat.',
      te: 'AnyDesk, TeamViewer లేదా చాట్‌లో పంపిన APK ఫైల్స్ ఎప్పుడూ ఇన్‌స్టాల్ చేయకండి.',
      hi: 'AnyDesk, TeamViewer या चैट में भेजी गई APK फाइलें कभी इंस्टॉल न करें।',
      kn: 'AnyDesk, TeamViewer ಅಥವಾ ಚಾಟ್‌ನಲ್ಲಿ ಕಳುಹಿಸಿದ APK ಫೈಲ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ.',
    },
    steps: {
      en: [
        'Do NOT download any app while a stranger is on the phone with you.',
        'If you already installed one, turn off mobile data/Wi-Fi and ask a trusted family member to uninstall it.',
      ],
      te: [
        'అపరిచితులతో ఫోన్‌లో మాట్లాడుతూ ఏ యాప్ డౌన్‌లోಡ್ చేయకండి.',
        'ఇప్పటికే ఇన్‌స్టాల్ చేసి ఉంటే ఇంటర్నెట్ ఆపివేసి కుటుంబ సభ్యుల సహాయంతో తీసివేయండి.',
      ],
      hi: [
        'अनजान व्यक्ति के कॉल पर रहते हुए कोई भी ऐप डाउनलोड न करें।',
        'यदि इंस्टॉल कर लिया है, तो इंटरनेट बंद करें और परिवार की मदद से हटाएं।',
      ],
      kn: [
        'ಅಪರಿಚಿತರು ಕರೆಯಲ್ಲಿರುವಾಗ ಯಾವುದೇ ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ.',
        'ಈಗಾಗಲೇ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿದ್ದರೆ ಇಂಟರ್ನೆಟ್ ಆಫ್ ಮಾಡಿ ಕುಟುಂಬದವರ ಸಹಾಯದಿಂದ ತೆಗೆದುಹಾಕಿ.',
      ],
    },
    warning: {
      en: 'Screen-sharing apps let strangers watch your phone screen and steal OTPs.',
      te: 'స్క్రీన్-షేరింగ్ యాప్‌ల ద్వారా మోసగాళ్లు మీ ఫోన్‌ను చూడగలరు.',
      hi: 'स्क्रीन-शेयरिंग ऐप से ठग आपका फोन स्क्रीन और OTP देख सकते हैं।',
      kn: 'ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್‌ಗಳಿಂದ ವಂಚಕರು ನಿಮ್ಮ ಫೋನ್ ಪರದೆ ಮತ್ತು OTP ನೋಡಬಹುದು.',
    },
  },
  {
    id: 'received-money',
    iconName: 'wallet',
    titles: {
      en: 'Someone says I received extra money by mistake',
      te: 'పొరపాటున మీకు డబ్బు పంపించానని చెప్తున్నారు',
      hi: 'कोई कहता है गलती से आपके खाते में पैसे आ गए हैं',
      kn: 'ತಪ್ಪಾಗಿ ನಿಮಗೆ ಹಣ ಬಂದಿದೆ ಎಂದು ಹೇಳುತ್ತಿದ್ದಾರೆ',
    },
    summary: {
      en: 'Check your official bank balance directly — never trust an SMS screenshot alone.',
      te: 'SMS చూసి నమ్మకండి — మీ అధికారిక బ్యాంక్ యాప్‌లో బ్యాలెన్స్ చెక్ చేయండి.',
      hi: 'केवल SMS या स्क्रीनशॉट पर भरोसा न करें — अपने आधिकारिक बैंक ऐप में बैलेंस जांचें।',
      kn: 'SMS ಅಥವಾ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ನಂಬಬೇಡಿ — ನಿಮ್ಮ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಬ್ಯಾಲೆನ್ಸ್ ನೋಡಿ.',
    },
    steps: {
      en: [
        'Open your official bank app yourself (do not click any link they sent).',
        'Confirm whether your actual bank balance really increased.',
        'Never send money back in a hurry without verifying with your bank.',
      ],
      te: [
        'వారు పంపిన లింక్ కాకుండా మీ అసలు బ్యాంక్ యాప్ ఓపెన్ చేసి చూడండి.',
        'నిజంగా బ్యాలెన్స్ పెరిగిందో లేదో నిర్ధారించుకోండి.',
        'తొందరపడి వెంటనే డబ్బు తిరిగి పంపకండి.',
      ],
      hi: [
        'उनके भेजे लिंक से नहीं, खुद अपना आधिकारिक बैंक ऐप खोलें।',
        'जांचें कि वास्तव में आपका बैंक बैलेंस बढ़ा है या नहीं।',
        'जल्दबाजी में पैसे वापस न भेजें।',
      ],
      kn: [
        'ಅವರು ಕಳುಹಿಸಿದ ಲಿಂಕ್ ಅಲ್ಲದೆ ನಿಮ್ಮ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆಯಿರಿ.',
        'ನಿಜವಾಗಿಯೂ ಬ್ಯಾಲೆನ್ಸ್ ಹೆಚ್ಚಾಗಿದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
        'ಅವಸರದಲ್ಲಿ ತಕ್ಷಣ ಹಣ ವಾಪಸ್ ಕಳುಹಿಸಬೇಡಿ.',
      ],
    },
    warning: {
      en: 'Fake SMS deposit alerts are a common trick to make you send real money.',
      te: 'నకిలీ SMS అలర్ట్‌లతో మిమ్మల్ని నిజమైన డబ్బు పంపేలా మోసం చేస్తారు.',
      hi: 'फर्जी SMS भेजकर आपसे असली पैसे वापस मंगवाना एक आम धोखाधड़ी है।',
      kn: 'ನಕಲಿ SMS ಕಳುಹಿಸಿ ನಿಮ್ಮಿಂದ ನಿಜವಾದ ಹಣ ಪಡೆಯುವುದು ಸಾಮಾನ್ಯ ವಂಚನೆಯಾಗಿದೆ.',
    },
  },
  {
    id: 'police-call',
    iconName: 'shield',
    titles: {
      en: 'Someone on video call claims to be Police / CBI',
      te: 'వీడియో కాల్‌లో పోలీసులు / CBI అని బెదిరిస్తున్నారు',
      hi: 'वीडियो कॉल पर कोई खुद को पुलिस या CBI बता रहा है',
      kn: 'ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ ಯಾರೋ ಪೊಲೀಸ್ / CBI ಎಂದು ಹೇಳುತ್ತಿದ್ದಾರೆ',
    },
    summary: {
      en: '"Digital Arrest" does not exist in Indian law. Hang up immediately.',
      te: '"డిజిటల్ అరెస్ట్" అనేది చట్టంలో లేదు. వెంటనే కాల్ కట్ చేయండి.',
      hi: '"डिजिटल अरेस्ट" जैसा कोई कानून नहीं है। तुरंत कॉल काट दें।',
      kn: '"ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ಎಂಬುದು ಭಾರತೀಯ ಕಾನೂನಿನಲ್ಲಿ ಇಲ್ಲ. ತಕ್ಷಣ ಕರೆ ಕಟ್ ಮಾಡಿ.',
    },
    steps: {
      en: [
        'Disconnect the video or voice call immediately.',
        'Never transfer money to any "verification account" or "court deposit".',
        'Call a trusted family member and report the caller at 1930.',
      ],
      te: [
        'వెంటనే వీడియో లేదా ఫోన్ కాల్ కట్ చేయండి.',
        'ఎలాంటి "వెరిఫికేషన్ ఖాతా"కు డబ్బు పంపకండి.',
        'కుటుంబ సభ్యులకు చెప్పండి మరియు 1930 కు రిపోర్ట్ చేయండి.',
      ],
      hi: [
        'तुरंत वीडियो या फोन कॉल काट दें।',
        'किसी भी "वेरिफिकेशन खाते" में पैसे न भेजें।',
        'परिवार को बताएं और 1930 पर रिपोर्ट करें।',
      ],
      kn: [
        'ತಕ್ಷಣ ವೀಡಿಯೊ ಅಥವಾ ಫೋನ್ ಕರೆ ಕಟ್ ಮಾಡಿ.',
        'ಯಾವುದೇ "ವೆರಿಫಿಕೇಶನ್ ಖಾತೆಗೆ" ಹಣ ಕಳುಹಿಸಬೇಡಿ.',
        'ಕುಟುಂಬದವರಿಗೆ ತಿಳಿಸಿ ಮತ್ತು 1930 ಗೆ ವರದಿ ಮಾಡಿ.',
      ],
    },
    warning: {
      en: 'Real police never interrogate or collect bail money over WhatsApp or Skype.',
      te: 'నిజమైన పోలీసులు ఎప్పుడూ వీడియో కాల్స్ ద్వారా డబ్బు అడగరు.',
      hi: 'असली पुलिस कभी WhatsApp या वीडियो कॉल पर पैसे नहीं मांगती।',
      kn: 'ನಿಜವಾದ ಪೊಲೀಸರು ಎಂದಿಗೂ ವೀಡಿಯೊ ಕರೆಯಲ್ಲಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
    },
  },
  {
    id: 'clicked-link',
    iconName: 'link',
    titles: {
      en: 'I accidentally clicked a suspicious link',
      te: 'నేను పొరపాటున అనుమానాస్పద లింక్ క్లిక్ చేశాను',
      hi: 'मैंने गलती से एक संदिग्ध लिंक पर क्लिक कर दिया',
      kn: 'ನಾನು ತಪ್ಪಾಗಿ ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿದ್ದೇನೆ',
    },
    summary: {
      en: 'Do not panic — close the page immediately and do not enter any details.',
      te: 'భయపడకండి — వెంటనే ఆ పేజీని మూసివేయండి, వివరాలు ఎంటర్ చేయకండి.',
      hi: 'घबराएं नहीं — तुरंत उस पेज को बंद करें और कोई जानकारी न भरें।',
      kn: 'ಗಾಬರಿಯಾಗಬೇಡಿ — ತಕ್ಷಣ ಆ ಪುಟವನ್ನು ಮುಚ್ಚಿ ಮತ್ತು ಯಾವುದೇ ವಿವರಗಳನ್ನು ನಮೂದಿಸಬೇಡಿ.',
    },
    steps: {
      en: [
        'Close the web browser tab right away without typing anything.',
        'Do NOT type your bank password, PIN, or OTP on that page.',
        'If you downloaded a file, delete it without opening it.',
        'If you already entered bank details, call 1930 and your bank immediately.',
      ],
      te: [
        'ఏమీ టైప్ చేయకుండా వెంటనే ఆ బ్రౌజర్ పేజీని మూసివేయండి.',
        'అందులో బ్యాంక్ పాస్‌వర్డ్, PIN లేదా OTP ఎంటర్ చేయకండి.',
        'ఏదైనా ఫైల్ డౌన్‌లోడ్ అయితే తెరవకుండా డిలీట్ చేయండి.',
        'వివరాలు ఇచ్చి ఉంటే వెంటనే 1930 మరియు మీ బ్యాంక్‌కు కాల్ చేయండి.',
      ],
      hi: [
        'बिना कुछ टाइप किए तुरंत ब्राउज़र पेज बंद कर दें।',
        'उस पेज पर बैंक पासवर्ड, PIN या OTP न लिखें।',
        'कोई फाइल डाउनलोड हुई हो तो बिना खोले डिलीट करें।',
        'यदि जानकारी भर दी है, तो तुरंत 1930 और अपने बैंक को कॉल करें।',
      ],
      kn: [
        'ಏನನ್ನೂ ಟೈಪ್ ಮಾಡದೆ ತಕ್ಷಣ ಬ್ರೌಸರ್ ಪುಟವನ್ನು ಮುಚ್ಚಿ.',
        'ಆ ಪುಟದಲ್ಲಿ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್, PIN ಅಥವಾ OTP ಹಾಕಬೇಡಿ.',
        'ಯಾವುದಾದರೂ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಆಗಿದ್ದರೆ ತೆರೆಯದೆ ಡಿಲೀಟ್ ಮಾಡಿ.',
        'ವಿವರಗಳನ್ನು ಹಾಕಿದ್ದರೆ ತಕ್ಷಣ 1930 ಮತ್ತು ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ಗೆ ಕರೆ ಮಾಡಿ.',
      ],
    },
    warning: {
      en: 'Closing the tab before entering details keeps your account safe.',
      te: 'వివరాలు ఇవ్వకముందే పేజీ మూసివేస్తే మీ ఖాతా సురక్షితంగా ఉంటుంది.',
      hi: 'जानकारी भरने से पहले पेज बंद कर देने पर आपका खाता सुरक्षित रहता है।',
      kn: 'ವಿವರಗಳನ್ನು ಹಾಕುವ ಮೊದಲೇ ಪುಟ ಮುಚ್ಚಿದರೆ ನಿಮ್ಮ ಖಾತೆ ಸುರಕ್ಷಿತವಾಗಿರುತ್ತದೆ.',
    },
  },
  {
    id: 'sent-money',
    iconName: 'send',
    titles: {
      en: 'I have already transferred money to a scammer',
      te: 'నేను ఇప్పటికే మోసగాడికి డబ్బు పంపాను',
      hi: 'मैंने पहले ही धोखेबाज को पैसे भेज दिए हैं',
      kn: 'ನಾನು ಈಗಾಗಲೇ ವಂಚಕರಿಗೆ ಹಣ ಕಳುಹಿಸಿದ್ದೇನೆ',
    },
    summary: {
      en: 'Act within minutes: call 1930, alert your bank, and save all screenshots.',
      te: 'తక్షణమే చర్య తీసుకోండి: 1930 కు కాల్ చేయండి, బ్యాంక్‌కు చెప్పండి.',
      hi: 'तुरंत कदम उठाएं: 1930 पर कॉल करें, बैंक को बताएं और स्क्रीनशॉट सेव करें।',
      kn: 'ತಕ್ಷಣ ಕ್ರಮ ಕೈಗೊಳ್ಳಿ: 1930 ಗೆ ಕರೆ ಮಾಡಿ, ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸಿ ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ.',
    },
    steps: {
      en: [
        'Call 1930 (National Cyber Crime Helpline) immediately.',
        'Call your bank using the official number on your card/passbook to freeze the card or account.',
        'Save the transaction ID, UTR number, SMS, and caller phone number.',
        'Submit a report on https://cybercrime.gov.in/ with a family member’s help if needed.',
      ],
      te: [
        'వెంటనే జాతీయ సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కు కాల్ చేయండి.',
        'మీ కార్డ్/పాస్‌బుక్‌పై ఉన్న అధికారిక నంబర్‌కు కాల్ చేసి ఖాతాను బ్లాక్ చేయించండి.',
        'లావాదేవీ ID, UTR నంబర్, SMS మరియు ఫోన్ నంబర్ భద్రపరచండి.',
        'https://cybercrime.gov.in/ లో ఫిర్యాదు నమోదు చేయండి.',
      ],
      hi: [
        'तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें।',
        'अपने कार्ड या पासबुक के आधिकारिक नंबर पर कॉल करके खाता या कार्ड ब्लॉक कराएं।',
        'ट्रांजेक्शन ID, UTR नंबर, SMS और कॉलर नंबर संभाल कर रखें।',
        'https://cybercrime.gov.in/ पर शिकायत दर्ज करें।',
      ],
      kn: [
        'ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಕ್ರೈಮ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
        'ನಿಮ್ಮ ಕಾರ್ಡ್/ಪಾಸ್‌ಬುಕ್‌ನಲ್ಲಿರುವ ಅಧಿಕೃತ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಖಾತೆ ತಡೆಹಿಡಿಯಿರಿ.',
        'ವಹಿವಾಟು ID, UTR ಸಂಖ್ಯೆ, SMS ಮತ್ತು ಕರೆ ಸಂಖ್ಯೆಯನ್ನು ಉಳಿಸಿ.',
        'https://cybercrime.gov.in/ ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.',
      ],
    },
    warning: {
      en: 'Reporting quickly gives banks the best chance to freeze suspicious transfers.',
      te: 'వెంటనే ఫిర్యాదు చేస్తే బ్యాంకులు డబ్బును నిలిపివేయడానికి అవకాశం ఉంటుంది.',
      hi: 'जल्दी रिपोर्ट करने से बैंक को संदिग्ध लेनदेन रोकने में मदद मिलती है।',
      kn: 'ತ್ವರಿತವಾಗಿ ವರದಿ ಮಾಡುವುದರಿಂದ ಬ್ಯಾಂಕುಗಳು ಹಣವನ್ನು ತಡೆಹಿಡಿಯಲು ಸಹಾಯವಾಗುತ್ತದೆ.',
    },
  },
];
