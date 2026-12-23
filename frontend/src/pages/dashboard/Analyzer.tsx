import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Bot, Link2, ShieldAlert, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { AnalyzeResponse } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';

export function Analyzer() {
  const { language, t } = useLanguage();
  const [message, setMessage] = useState('');
  const [consentAI, setConsentAI] = useState(false);

  const sampleMessages = [
    { label: t('analyzer.sampleScamLabel'), text: t('analyzer.sampleScamText') },
    { label: t('analyzer.sampleSafeLabel'), text: t('analyzer.sampleSafeText') },
  ];

  const analyzeMutation = useMutation<
    AnalyzeResponse,
    Error,
    { message: string; consent_external_ai: boolean; language: string }
  >({
    mutationFn: async (payload) => (await api.post(ENDPOINTS.ANALYZER.ANALYZE, payload)).data,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    analyzeMutation.mutate({ message: message.trim(), consent_external_ai: consentAI, language });
  };

  const result = analyzeMutation.data;

  const badgeVariant = (risk: string) => {
    if (risk === 'high') return 'danger';
    if (risk === 'moderate') return 'warning';
    if (risk === 'low') return 'success';
    return 'default';
  };

  const riskBadgeText = (risk: string) => {
    if (risk === 'high') return t('analyzer.riskHigh');
    if (risk === 'moderate') return t('analyzer.riskModerate');
    if (risk === 'low') return t('analyzer.riskLow');
    return t('analyzer.riskUnknown');
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('analyzer.title')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('analyzer.subtitle')}</p>
          </div>
          <Link to="/dashboard/link-detector">
            <Button size="sm" variant="outline">
              <Link2 className="h-4 w-4" />
              {t('nav.linkDetector')}
            </Button>
          </Link>
        </div>

        <Alert variant="warning" title={t('analyzer.safetyTitle')}>
          {t('analyzer.safetyBody')}
        </Alert>

        <Card>
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {sampleMessages.map((s) => (
                <Button key={s.label} size="sm" variant="outline" onClick={() => setMessage(s.text)}>
                  {t('analyzer.loadPrefix')} {s.label}
                </Button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="scam-message-input" className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                  {t('analyzer.inputLabel')}
                </label>
                <textarea
                  id="scam-message-input"
                  rows={5}
                  maxLength={5000}
                  placeholder={t('analyzer.placeholder')}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3b5bdb] dark:border-[#243b64] dark:bg-[#091326] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#748ffc]"
                  required
                />
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAI}
                  onChange={(e) => setConsentAI(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />
                <span>
                  <strong>{t('analyzer.consentTitle')}</strong> {t('analyzer.consentDesc')}
                </span>
              </label>

              <Button type="submit" size="lg" isLoading={analyzeMutation.isPending} disabled={!message.trim()}>
                <Bot className="h-5 w-5" />
                {t('analyzer.analyzeBtn')}
              </Button>
            </form>
          </CardBody>
        </Card>

        {analyzeMutation.isError && <Alert variant="error">{t('analyzer.errorMsg')}</Alert>}

        {result && (
          <Card>
            <CardBody className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1c2f52] pb-4">
                <div className="flex items-center gap-2">
                  {result.risk_level === 'high' ? (
                    <ShieldAlert className="h-6 w-6 text-[#e03131]" />
                  ) : (
                    <ShieldCheck className="h-6 w-6 text-[#3b5bdb] dark:text-[#74c0fc]" />
                  )}
                  <h2 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">
                    {t('analyzer.secA')} {result.risk_label}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={badgeVariant(result.risk_level)}>{riskBadgeText(result.risk_level)}</Badge>
                  <Badge variant="info">
                    {result.analysis_mode === 'hybrid_ai' ? t('analyzer.modeHybrid') : t('analyzer.modeRule')}
                  </Badge>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{result.summary}</p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 dark:border-[#243b64] p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d] dark:text-slate-100">{t('analyzer.secB')}</h3>
                  {result.warning_signs.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {result.warning_signs.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">{t('analyzer.noIndicators')}</p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#243b64] p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d] dark:text-slate-100">{t('analyzer.secC')}</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    {result.message_analysis.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                  {result.ai_analysis && (
                    <div className="mt-2 rounded-lg bg-[#f0f4ff] p-3 text-xs text-[#0f1f3d] dark:bg-[#16284a] dark:text-slate-100">
                      <strong>{t('analyzer.aiContext')}</strong> {result.ai_analysis}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 dark:border-[#243b64] p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d] dark:text-slate-100">{t('analyzer.secD')}</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    {result.recommended_actions.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#243b64] p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d] dark:text-slate-100">{t('analyzer.secE')}</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    {result.verification_steps.map((v, i) => <li key={i}>{v}</li>)}
                  </ul>
                </div>
              </div>

              <Alert variant="info" title={t('analyzer.secF')}>
                {result.disclaimer}
              </Alert>
            </CardBody>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
