import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Copy, ExternalLink, PhoneCall, Volume2, VolumeX } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { EmergencyResources } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { SeniorLayout } from '../../layouts/SeniorLayout';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Progress';
import { copyToClipboard } from '../../utils/helpers';
import { speakText, stopSpeech } from '../../utils/tts';

export function SeniorEmergency() {
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery<EmergencyResources>({
    queryKey: ['emergency-resources', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.EMERGENCY.RESOURCES}?lang=${language}`)).data,
  });

  useEffect(() => {
    return () => {
      setSpeaking(false);
      void stopSpeech();
    };
  }, [language]);

  const handleSpeak = () => {
    if (speaking) {
      void stopSpeech();
      setSpeaking(false);
      return;
    }
    const script = `${data?.title || t('emergency.title')}. ${data?.subtitle || ''}. ${(data?.checklist || []).join('. ')}`;
    setVoiceNotice(false);
    void speakText(script, language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onUnsupported: () => {
        setSpeaking(false);
        setVoiceNotice(true);
      },
    });
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(data?.helpline || '1930');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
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

        <div className="rounded-3xl bg-[#e03131] p-8 text-white space-y-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{data?.title || t('emergency.title')}</h1>
          <p className="text-xl text-red-50">{data?.subtitle}</p>
          <p className="text-6xl font-black tracking-wider">1930</p>

          <div className="flex flex-wrap gap-4">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-3 rounded-2xl !bg-white px-6 py-4 text-xl font-extrabold !text-[#e03131] hover:!bg-red-50"
            >
              <PhoneCall className="h-7 w-7" />
              <span>{t('emergency.callNow')}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-3 rounded-2xl border-2 border-white bg-transparent px-6 py-4 text-xl font-bold text-white hover:bg-white/15 cursor-pointer"
            >
              {copied ? <Check className="h-6 w-6" /> : <Copy className="h-6 w-6" />}
              <span>{copied ? t('emergency.copied') : t('emergency.copyHelpline')}</span>
            </button>

            <button
              type="button"
              onClick={handleSpeak}
              className="inline-flex items-center gap-3 rounded-2xl border-2 border-white bg-[#1e3a5f] px-6 py-4 text-xl font-bold text-white hover:bg-[#0f1f3d] cursor-pointer"
            >
              {speaking ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
              <span>{speaking ? t('senior.stopAudio') : t('senior.listen')}</span>
            </button>

            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-2xl border-2 border-white bg-transparent px-6 py-4 text-xl font-bold text-white hover:bg-white/15"
            >
              <ExternalLink className="h-6 w-6" />
              <span>{t('emergency.openPortal')}</span>
            </a>
          </div>
        </div>

        {voiceNotice && <Alert variant="warning">{t('senior.voiceUnsupported')}</Alert>}

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <Alert variant="error">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{t('common.loadError')}</span>
              <button
                type="button"
                onClick={() => void refetch()}
                className="rounded-xl border border-current px-4 py-2 font-bold cursor-pointer"
              >
                {t('common.retry')}
              </button>
            </div>
          </Alert>
        ) : (
          <div className="rounded-3xl border-3 border-[#0f1f3d] bg-white p-6 sm:p-8 space-y-4 dark:border-[#3b5bdb] dark:bg-[#0e1a30]">
            <h2 className="text-2xl font-extrabold text-[#0f1f3d] dark:text-slate-100">{t('emergency.stepsTitle')}</h2>
            <ol className="space-y-4">
              {(data?.checklist || []).map((step, idx) => (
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
          </div>
        )}
      </div>
    </SeniorLayout>
  );
}
