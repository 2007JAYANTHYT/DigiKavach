import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Copy, ExternalLink, PhoneCall, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { EmergencyResources } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../features/auth/useAuth';
import { PublicLayout } from '../../layouts/PublicLayout';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { copyToClipboard, sanitizeExternalUrl } from '../../utils/helpers';

export function Emergency() {
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAuth();
  const [copied, setCopied] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery<EmergencyResources>({
    queryKey: ['emergency-resources', language],
    queryFn: async () => {
      const res = await api.get(`${ENDPOINTS.EMERGENCY.RESOURCES}?lang=${language}`);
      return res.data;
    },
  });

  const handleCopy = async () => {
    const ok = await copyToClipboard(data?.helpline || '1930');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const content = (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="rounded-2xl bg-[#e03131] p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <ShieldAlert className="h-4 w-4" />
              {t('emergency.helplineLabel')}
            </div>
            <h1 className="text-3xl font-extrabold">{data?.title || t('emergency.title')}</h1>
            <p className="text-red-100 max-w-2xl">{data?.subtitle}</p>
          </div>
          <div className="text-right">
            <p className="text-5xl font-black tracking-wider">{data?.helpline || '1930'}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={`tel:${data?.helpline || '1930'}`}>
            <Button size="lg" className="!bg-white !text-[#e03131] hover:!bg-red-50">
              <PhoneCall className="h-5 w-5" />
              {t('emergency.callNow')}
            </Button>
          </a>
          <Button
            size="lg"
            variant="outline"
            className="!border-white !text-white !bg-transparent hover:!bg-white/15"
            onClick={handleCopy}
          >
            {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            {copied ? t('emergency.copied') : t('emergency.copyHelpline')}
          </Button>
          <a
            href={sanitizeExternalUrl(data?.portal_url, 'https://cybercrime.gov.in/')}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              size="lg"
              variant="outline"
              className="!border-white !text-white !bg-transparent hover:!bg-white/15"
            >
              <ExternalLink className="h-5 w-5" />
              {t('emergency.openPortal')}
            </Button>
          </a>
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <LoadErrorAlert onRetry={() => void refetch()} />
      ) : (
        <>
          <Alert variant="warning" title={t('emergency.warningTitle')}>
            {data?.warning}
          </Alert>

          <Card>
            <CardBody className="space-y-4">
              <h2 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('emergency.stepsTitle')}</h2>
              <ol className="space-y-3">
                {(data?.checklist || []).map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-100"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0f1f3d] text-xs font-bold text-white dark:bg-[#3b5bdb]">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </CardBody>
          </Card>

          <Alert variant="info" title={t('emergency.disclaimerTitle')}>
            {data?.disclaimer}
          </Alert>
        </>
      )}
    </div>
  );

  return isAuthenticated ? <DashboardLayout>{content}</DashboardLayout> : <PublicLayout>{content}</PublicLayout>;
}
