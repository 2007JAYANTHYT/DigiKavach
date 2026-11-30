import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ban,
  Download,
  KeyRound,
  Link2,
  PhoneCall,
  QrCode,
  Send,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { SeniorLayout } from '../../layouts/SeniorLayout';
import { useLanguage } from '../../hooks/useLanguage';
import { SENIOR_SITUATIONS, type SeniorSituationItem } from './seniorData';
import { SUPPORTED_LANGUAGES } from '../../utils/constants';
import { Alert } from '../../components/ui/Alert';

const ICONS = {
  key: KeyRound,
  qr: QrCode,
  ban: Ban,
  download: Download,
  wallet: Wallet,
  shield: ShieldAlert,
  link: Link2,
  send: Send,
};

export function SeniorDashboard() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [speaking, setSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(false);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeakIntro = () => {
    if (!('speechSynthesis' in window)) {
      setVoiceNotice(true);
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const speechLang = SUPPORTED_LANGUAGES.find((l) => l.code === language)?.speechLang || 'en-IN';
    const voices = window.speechSynthesis.getVoices();
    const hasLangVoice =
      language === 'en' || voices.length === 0 || voices.some((v) => v.lang.toLowerCase().startsWith(language));

    if (!hasLangVoice) {
      setVoiceNotice(true);
    } else {
      setVoiceNotice(false);
    }

    const utterance = new SpeechSynthesisUtterance(`${t('senior.title')}. ${t('senior.goldenRule')}`);
    utterance.lang = speechLang;
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setVoiceNotice(true);
    };

    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <SeniorLayout>
      <div className="space-y-8">
        <div className="rounded-3xl bg-[#0f1f3d] p-6 sm:p-8 text-white space-y-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t('senior.title')}</h1>
          <p className="text-xl text-slate-200">{t('senior.subtitle')}</p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={handleSpeakIntro}
              className="inline-flex items-center gap-3 rounded-2xl bg-[#3b5bdb] px-6 py-4 text-xl font-bold text-white hover:bg-[#364fc7] cursor-pointer"
            >
              {speaking ? <VolumeX className="h-7 w-7" /> : <Volume2 className="h-7 w-7" />}
              <span>{speaking ? t('senior.stopAudio') : t('senior.listen')}</span>
            </button>

            <Link
              to="/senior/emergency"
              className="inline-flex items-center gap-3 rounded-2xl bg-[#e03131] px-6 py-4 text-xl font-extrabold text-white hover:bg-[#c92a2a]"
            >
              <PhoneCall className="h-7 w-7" />
              <span>{t('senior.emergencyBtn')}</span>
            </Link>
          </div>
        </div>

        {voiceNotice && <Alert variant="warning">{t('senior.voiceUnsupported')}</Alert>}

        <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 text-lg font-bold text-amber-950 dark:border-amber-600/80 dark:bg-amber-950/50 dark:text-amber-100">
          {t('senior.goldenRule')}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {SENIOR_SITUATIONS.map((sit: SeniorSituationItem) => {
            const Icon = ICONS[sit.iconName];
            return (
              <button
                key={sit.id}
                type="button"
                onClick={() => navigate(`/senior/situation/${sit.id}`)}
                className="dk-card-interactive flex items-start gap-4 rounded-3xl border-3 border-[#1e3a5f] bg-white p-6 text-left shadow-sm hover:bg-[#f0f4ff] dark:border-[#3b5bdb] dark:bg-[#0e1a30] dark:hover:bg-[#16284a] cursor-pointer"
              >
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0f1f3d] text-white dark:bg-[#3b5bdb]">
                  <Icon className="h-9 w-9" />
                </span>
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-extrabold text-[#0f1f3d] leading-snug">
                    {sit.titles[language] || sit.titles.en}
                  </h2>
                  <p className="text-lg text-slate-700 leading-relaxed">
                    {sit.summary[language] || sit.summary.en}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </SeniorLayout>
  );
}
