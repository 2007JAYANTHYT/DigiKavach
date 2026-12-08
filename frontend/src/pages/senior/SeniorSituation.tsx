import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, PhoneCall, Volume2, VolumeX } from 'lucide-react';
import { SeniorLayout } from '../../layouts/SeniorLayout';
import { useLanguage } from '../../hooks/useLanguage';
import { SENIOR_SITUATIONS } from './seniorData';
import { Alert } from '../../components/ui/Alert';
import { speakText, stopSpeech } from '../../utils/tts';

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
      setSpeaking(false);
      void stopSpeech();
    };
  }, [language, id]);

  const handleSpeak = () => {
    if (speaking) {
      void stopSpeech();
      setSpeaking(false);
      return;
    }

    setVoiceNotice(false);
    const script = `${title}. ${summary}. ${steps.join('. ')}. ${warning}`;
    void speakText(script, language, {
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
      <div className="space-y-6">
        <Link
          to="/senior"
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#0f1f3d] bg-white px-5 py-3 text-lg font-bold text-[#0f1f3d] hover:bg-slate-100 dark:border-[#748ffc] dark:bg-[#111f38] dark:text-slate-100 dark:hover:bg-[#182b4d]"
        >
          <ArrowLeft className="h-6 w-6" />
          <span>{t('senior.backHome')}</span>
        </Link>

        <div className="rounded-3xl border-3 border-[#0f1f3d] bg-white p-6 sm:p-8 space-y-6 dark:border-[#3b5bdb] dark:bg-[#0e1a30]">
          <h1 className="text-3xl font-extrabold text-[#0f1f3d] dark:text-slate-100">{title}</h1>
          <p className="text-xl font-medium text-slate-800 dark:text-slate-200">{summary}</p>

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
                className="flex items-start gap-4 rounded-2xl border-2 border-slate-300 bg-slate-50 p-5 text-xl font-semibold text-slate-900 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-100"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0f1f3d] text-lg font-extrabold text-white dark:bg-[#3b5bdb]">
                  {idx + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>

          <div className="rounded-2xl border-2 border-red-400 bg-red-50 p-5 text-xl font-bold text-red-950 dark:border-red-700/80 dark:bg-red-950/60 dark:text-red-100">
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
