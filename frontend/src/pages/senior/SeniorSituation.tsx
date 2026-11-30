import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, PhoneCall, Volume2, VolumeX } from 'lucide-react';
import { SeniorLayout } from '../../layouts/SeniorLayout';
import { useLanguage } from '../../hooks/useLanguage';
import { SENIOR_SITUATIONS } from './seniorData';
import { SUPPORTED_LANGUAGES } from '../../utils/constants';
import { Alert } from '../../components/ui/Alert';

export function SeniorSituation() {
  const { id } = useParams<{ id: string }>();
  const { language, t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(false);

  const situation = SENIOR_SITUATIONS.find((s) => s.id === id) || SENIOR_SITUATIONS[0];
  const title = situation.titles[language] || situation.titles.en;
  const summary = situation.summary[language] || situation.summary.en;
  const steps = situation.steps[language] || situation.steps.en;
  const warning = situation.warning[language] || situation.warning.en;

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = () => {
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

    const script = `${title}. ${summary}. ${steps.join('. ')}. ${warning}`;
    const utterance = new SpeechSynthesisUtterance(script);
    utterance.lang = speechLang;
    utterance.rate = 0.88;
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
      <div className="space-y-6">
        <Link
          to="/senior"
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#0f1f3d] bg-white px-5 py-3 text-lg font-bold text-[#0f1f3d] hover:bg-slate-100"
        >
          <ArrowLeft className="h-6 w-6" />
          <span>{t('senior.backHome')}</span>
        </Link>

        <div className="rounded-3xl border-3 border-[#0f1f3d] bg-white p-6 sm:p-8 space-y-6">
          <h1 className="text-3xl font-extrabold text-[#0f1f3d]">{title}</h1>
          <p className="text-xl font-medium text-slate-800">{summary}</p>

          <button
            type="button"
            onClick={handleSpeak}
            className="inline-flex items-center gap-3 rounded-2xl bg-[#3b5bdb] px-6 py-4 text-xl font-bold text-white hover:bg-[#364fc7] cursor-pointer"
          >
            {speaking ? <VolumeX className="h-7 w-7" /> : <Volume2 className="h-7 w-7" />}
            <span>{speaking ? t('senior.stopAudio') : t('senior.listen')}</span>
          </button>

          {voiceNotice && <Alert variant="warning">{t('senior.voiceUnsupported')}</Alert>}

          <ol className="space-y-4">
            {steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-4 rounded-2xl border-2 border-slate-300 bg-slate-50 p-5 text-xl font-semibold text-slate-900"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0f1f3d] text-lg font-extrabold text-white">
                  {idx + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl border-2 border-red-400 bg-red-50 p-5 text-xl font-bold text-red-950">
            {warning}
          </div>

          <Link
            to="/senior/emergency"
            className="inline-flex items-center gap-3 rounded-2xl bg-[#e03131] px-6 py-4 text-xl font-extrabold text-white hover:bg-[#c92a2a]"
          >
            <PhoneCall className="h-7 w-7" />
            <span>{t('senior.emergencyBtn')}</span>
          </Link>
        </div>
      </div>
    </SeniorLayout>
  );
}
