import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Copy, ExternalLink, PhoneCall } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { EmergencyResources } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { SeniorLayout } from '../../layouts/SeniorLayout';
import { copyToClipboard } from '../../utils/helpers';

export function SeniorEmergency() {
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const { data } = useQuery<EmergencyResources>({
    queryKey: ['emergency-resources', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.EMERGENCY.RESOURCES}?lang=${language}`)).data,
  });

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
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#0f1f3d] bg-white px-5 py-3 text-lg font-bold text-[#0f1f3d]"
        >
          <ArrowLeft className="h-6 w-6" />
          <span>{t('senior.backHome')}</span>
        </Link>

        <div className="rounded-3xl bg-[#e03131] p-8 text-white space-y-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{data?.title || t('emergency.title')}</h1>
          <p className="text-xl">{data?.subtitle}</p>
          <p className="text-6xl font-black tracking-wider">1930</p>

          <div className="flex flex-wrap gap-4">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-4 text-xl font-extrabold text-[#e03131]"
            >
              <PhoneCall className="h-7 w-7" />
              <span>{t('emergency.callNow')}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-3 rounded-2xl border-2 border-white px-6 py-4 text-xl font-bold text-white cursor-pointer"
            >
              {copied ? <Check className="h-6 w-6" /> : <Copy className="h-6 w-6" />}
              <span>{copied ? t('emergency.copied') : t('emergency.copyHelpline')}</span>
            </button>

            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-2xl border-2 border-white px-6 py-4 text-xl font-bold text-white"
            >
              <ExternalLink className="h-6 w-6" />
              <span>{t('emergency.openPortal')}</span>
            </a>
          </div>
        </div>

        <div className="rounded-3xl border-3 border-[#0f1f3d] bg-white p-6 sm:p-8 space-y-4">
          <h2 className="text-2xl font-extrabold text-[#0f1f3d]">{t('emergency.stepsTitle')}</h2>
          <ol className="space-y-4">
            {(data?.checklist || []).map((step, idx) => (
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
        </div>
      </div>
    </SeniorLayout>
  );
}
