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
import { Alert } from '../../components/ui/Alert';
import { speakText, stopSpeech } from '../../utils/tts';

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
      setSpeaking(false);
      void stopSpeech();
    };
  }, [language]);

  const handleSpeakIntro = () => {
    if (speaking) {
      void stopSpeech();
      setSpeaking(false);
      return;
    }

    setVoiceNotice(false);
    void speakText(`${t('senior.title')}. ${t('senior.goldenRule')}`, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onUnsupported: () => {
        setSpeaking(false);
        setVoiceNotice(true);
      },
    });
  };

  return (
    <SeniorLayout>
      <div className="space-y-8">
        <div className="dk-mesh-hero rounded-3xl border border-sky-400/20 p-6 sm:p-8 text-white space-y-5 shadow-lg">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t('senior.title')}</h1>
          <p className="text-xl text-slate-200">{t('senior.subtitle')}</p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={handleSpeakIntro}
              className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#4338ca] to-[#0284c7] px-6 py-4 text-xl font-bold text-white shadow-md hover:from-[#4f46e5] hover:to-[#0ea5e9] cursor-pointer"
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
                className="dk-card-interactive flex items-start gap-4 rounded-3xl border-3 border-[#1b2a63] bg-white p-6 text-left shadow-sm hover:bg-indigo-50/70 dark:border-sky-400/60 dark:bg-[#0c162d] dark:hover:bg-[#132247] cursor-pointer"
              >
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#121f4a] to-[#4338ca] text-white dark:from-[#4338ca] dark:to-[#0284c7]">
                  <Icon className="h-9 w-9" />
                </span>
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-extrabold text-[#0b132b] dark:text-slate-100 leading-snug">
                    {sit.titles[language] || sit.titles.en}
                  </h2>
                  <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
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
