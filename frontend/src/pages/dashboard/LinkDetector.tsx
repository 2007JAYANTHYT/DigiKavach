import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Link2,
  PhoneCall,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { LinkCheckResponse } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';

const SAMPLE_URLS = {
  phish: 'http://sbi-kyc-verify.secure-update.xyz/login',
  short: 'https://bit.ly/fake-kyc-demo',
  safe: 'https://cybercrime.gov.in/',
} as const;

export function LinkDetector() {
  const { language, t } = useLanguage();
  const [urlInput, setUrlInput] = useState('');
  const [checkVT, setCheckVT] = useState(true);
  const [consentAI, setConsentAI] = useState(false);

  const checkMutation = useMutation<
    LinkCheckResponse,
    Error,
    { url: string; check_virustotal: boolean; consent_external_ai: boolean; language: string }
  >({
    mutationFn: async (payload) => (await api.post(ENDPOINTS.ANALYZER.CHECK_LINK, payload)).data,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned) return;
    checkMutation.mutate({
      url: cleaned,
      check_virustotal: checkVT,
      consent_external_ai: consentAI,
      language,
    });
  };

  const result = checkMutation.data;

  const badgeVariant = (risk: string) => {
    if (risk === 'high') return 'danger';
    if (risk === 'moderate') return 'warning';
    if (risk === 'low') return 'success';
    return 'default';
  };

  const riskBadgeText = (risk: string) => {
    if (risk === 'high') return t('linkDetector.riskHigh');
    if (risk === 'moderate') return t('linkDetector.riskModerate');
    if (risk === 'low') return t('linkDetector.riskLow');
    return t('linkDetector.riskUnknown');
  };

  const severityLabel = (severity: 'low' | 'moderate' | 'high') => {
    if (severity === 'high') return t('linkDetector.sevHigh');
    if (severity === 'moderate') return t('linkDetector.sevModerate');
    return t('linkDetector.sevLow');
  };

  const scoreBarColor = (score: number, risk: string) => {
    if (risk === 'high' || score >= 60) return 'bg-[#e03131]';
    if (risk === 'moderate' || score >= 25) return 'bg-amber-500';
    return 'bg-emerald-600 dark:bg-emerald-500';
  };

  const modeLabel = (mode: string) => {
    if (mode === 'hybrid_ai_virustotal') return t('linkDetector.modeFull');
    if (mode === 'static_virustotal') return t('linkDetector.modeVt');
    if (mode === 'hybrid_ai') return t('linkDetector.modeHybrid');
    return t('linkDetector.modeStatic');
  };

  const samples = [
    { label: t('linkDetector.samplePhishLabel'), value: SAMPLE_URLS.phish },
    { label: t('linkDetector.sampleShortLabel'), value: SAMPLE_URLS.short },
    { label: t('linkDetector.sampleSafeLabel'), value: SAMPLE_URLS.safe },
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">
              <Link2 className="h-6 w-6 text-indigo-600 dark:text-sky-400" />
              {t('linkDetector.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('linkDetector.subtitle')}</p>
          </div>
          <Link to="/dashboard/analyzer">
            <Button size="sm" variant="outline">
              <Bot className="h-4 w-4" />
              {t('linkDetector.openMsgAnalyzer')}
            </Button>
          </Link>
        </div>

        <Alert variant="warning" title={t('linkDetector.safetyTitle')}>
          {t('linkDetector.safetyBody')}
        </Alert>

        <Card>
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {samples.map((s) => (
                <Button key={s.label} size="sm" variant="outline" onClick={() => setUrlInput(s.value)}>
                  {t('linkDetector.loadPrefix')} {s.label}
                </Button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="phishing-url-input"
                  className="mb-1.5 block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t('linkDetector.inputLabel')}
                </label>
                <input
                  id="phishing-url-input"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={2048}
                  placeholder={t('linkDetector.placeholder')}
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#3b5bdb] dark:border-[#243b64] dark:bg-[#091326] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#748ffc]"
                  required
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={checkVT}
                  onChange={(e) => setCheckVT(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />
                <span>
                  <strong>{t('linkDetector.vtToggleTitle')}</strong> {t('linkDetector.vtToggleDesc')}
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={consentAI}
                  onChange={(e) => setConsentAI(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />
                <span>
                  <strong>{t('linkDetector.consentTitle')}</strong> {t('linkDetector.consentDesc')}
                </span>
              </label>

              <Button type="submit" size="lg" isLoading={checkMutation.isPending} disabled={!urlInput.trim()}>
                <Search className="h-5 w-5" />
                {t('linkDetector.checkBtn')}
              </Button>
            </form>
          </CardBody>
        </Card>

        {checkMutation.isError && <Alert variant="error">{t('linkDetector.errorMsg')}</Alert>}

        {result && (
          <Card>
            <CardBody className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-[#1c2f52]">
                <div className="flex items-center gap-2">
                  {result.risk_level === 'high' ? (
                    <ShieldAlert className="h-6 w-6 text-[#e03131]" />
                  ) : result.risk_level === 'moderate' ? (
                    <AlertTriangle className="h-6 w-6 text-amber-500" />
                  ) : result.risk_level === 'low' ? (
                    <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <ShieldQuestion className="h-6 w-6 text-slate-500 dark:text-slate-300" />
                  )}
                  <h2 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{result.risk_label}</h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={badgeVariant(result.risk_level)}>{riskBadgeText(result.risk_level)}</Badge>
                  <Badge variant="info">{modeLabel(result.analysis_mode)}</Badge>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>{t('linkDetector.riskScoreLabel')}</span>
                  <span>{result.risk_score} / 100</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#132247]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${scoreBarColor(result.risk_score, result.risk_level)}`}
                    style={{ width: `${Math.min(100, Math.max(0, result.risk_score))}%` }}
                  />
                </div>
              </div>

              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{result.summary}</p>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#243b64] dark:bg-[#0d1930]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0f1f3d] dark:text-slate-100">
                    {t('linkDetector.parsedTitle')}
                  </h3>
                  {result.parsed.is_official_domain && (
                    <Badge variant="success">
                      <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                      {t('linkDetector.officialBadge')}
                    </Badge>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('linkDetector.defangedLabel')}
                  </span>
                  <code className="mt-1 block break-all rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 select-all dark:border-[#1c2f52] dark:bg-[#071022] dark:text-sky-200">
                    {result.parsed.defanged_url}
                  </code>
                </div>

                <div className="grid gap-3 text-xs sm:grid-cols-3">
                  <div className="rounded-lg bg-white p-2.5 dark:bg-[#111f38]">
                    <span className="block text-slate-500 dark:text-slate-400">{t('linkDetector.domainLabel')}</span>
                    <span className="mt-0.5 block break-all font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {result.parsed.registered_domain || '—'}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 dark:bg-[#111f38]">
                    <span className="block text-slate-500 dark:text-slate-400">{t('linkDetector.schemeLabel')}</span>
                    <span className="mt-0.5 block font-mono font-semibold uppercase text-slate-900 dark:text-slate-100">
                      {result.parsed.scheme || '—'}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 dark:bg-[#111f38]">
                    <span className="block text-slate-500 dark:text-slate-400">{t('linkDetector.tldLabel')}</span>
                    <span className="mt-0.5 block font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {result.parsed.tld ? `.${result.parsed.tld}` : '—'}
                    </span>
                  </div>
                </div>

                {result.parsed.impersonated_brand && (
                  <Alert variant="error">
                    <strong>{t('linkDetector.impersonatedLabel')}</strong> {result.parsed.impersonated_brand}
                  </Alert>
                )}
              </div>

              {result.virustotal && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-[#243b64] dark:bg-[#0d1930]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0f1f3d] dark:text-slate-100">
                      {t('linkDetector.vtTitle')}
                    </h3>
                    <Badge
                      variant={
                        result.virustotal.status === 'checked'
                          ? result.virustotal.malicious > 0
                            ? 'danger'
                            : result.virustotal.suspicious > 0
                              ? 'warning'
                              : 'success'
                          : 'default'
                      }
                    >
                      {result.virustotal.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{result.virustotal.message}</p>
                  {result.virustotal.status === 'checked' && (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
                        <div className="rounded-lg bg-red-50 p-2 dark:bg-red-950/40">
                          <span className="block text-lg font-extrabold text-[#e03131] dark:text-red-300">
                            {result.virustotal.malicious}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{t('linkDetector.vtMalicious')}</span>
                        </div>
                        <div className="rounded-lg bg-amber-50 p-2 dark:bg-amber-950/40">
                          <span className="block text-lg font-extrabold text-amber-700 dark:text-amber-300">
                            {result.virustotal.suspicious}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{t('linkDetector.vtSuspicious')}</span>
                        </div>
                        <div className="rounded-lg bg-emerald-50 p-2 dark:bg-emerald-950/40">
                          <span className="block text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                            {result.virustotal.harmless}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{t('linkDetector.vtHarmless')}</span>
                        </div>
                        <div className="rounded-lg bg-white p-2 dark:bg-[#111f38]">
                          <span className="block text-lg font-extrabold text-slate-700 dark:text-slate-200">
                            {result.virustotal.undetected}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{t('linkDetector.vtUndetected')}</span>
                        </div>
                      </div>
                      {result.virustotal.flagged_engines.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {t('linkDetector.vtFlaggedBy')}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {result.virustotal.flagged_engines.map((eng) => (
                              <Badge key={eng} variant="danger">
                                {eng}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              <div className="space-y-2.5 rounded-xl border border-slate-200 p-4 dark:border-[#243b64]">
                <h3 className="text-sm font-bold text-[#0f1f3d] dark:text-slate-100">
                  {t('linkDetector.indicatorsTitle')}
                </h3>
                {result.indicators.length > 0 ? (
                  <div className="space-y-2">
                    {result.indicators.map((ind, idx) => (
                      <div
                        key={`${ind.code}-${idx}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#1c2f52] dark:bg-[#111f38]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#0f1f3d] dark:text-slate-100">{ind.title}</span>
                          <Badge variant={badgeVariant(ind.severity)}>{severityLabel(ind.severity)}</Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{ind.description}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">{t('linkDetector.noIndicators')}</p>
                )}
              </div>

              {result.ai_analysis && (
                <div className="rounded-xl border border-indigo-200 bg-[#f0f4ff] p-4 text-sm text-[#0f1f3d] dark:border-[#243b64] dark:bg-[#16284a] dark:text-slate-100">
                  <strong>{t('linkDetector.aiContext')}</strong> {result.ai_analysis}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-[#243b64]">
                  <h3 className="text-sm font-bold text-[#0f1f3d] dark:text-slate-100">
                    {t('linkDetector.actionsTitle')}
                  </h3>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                    {result.recommended_actions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-[#243b64]">
                  <h3 className="text-sm font-bold text-[#0f1f3d] dark:text-slate-100">
                    {t('linkDetector.verifyTitle')}
                  </h3>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
                    {result.verification_steps.map((v, i) => (
                      <li key={i}>{v}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/dashboard/emergency">
                  <Button variant="danger" size="sm">
                    <PhoneCall className="h-4 w-4" />
                    {t('linkDetector.reportBtn')}
                  </Button>
                </Link>
                <Link to="/dashboard/analyzer">
                  <Button variant="outline" size="sm">
                    <Bot className="h-4 w-4" />
                    {t('linkDetector.openMsgAnalyzer')}
                  </Button>
                </Link>
              </div>

              <Alert variant="info" title={t('linkDetector.disclaimerTitle')}>
                {result.disclaimer}
              </Alert>
            </CardBody>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
