import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Bot, ShieldAlert, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { AnalyzeResponse } from '../../types/features';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';

const SAMPLE_FICTIONAL_MESSAGES = [
  {
    label: 'Sample KYC Scam SMS',
    text: 'URGENT: Your DemoBank account will be suspended tonight. Update your KYC immediately at http://bit.ly/fake-kyc-demo and enter your OTP.',
  },
  {
    label: 'Sample Safe Message',
    text: 'Hi Rohan, our college project review is scheduled for tomorrow at 10 AM in Lab 3.',
  },
];

export function Analyzer() {
  const [message, setMessage] = useState('');
  const [consentAI, setConsentAI] = useState(false);

  const analyzeMutation = useMutation<AnalyzeResponse, Error, { message: string; consent_external_ai: boolean }>({
    mutationFn: async (payload) => (await api.post(ENDPOINTS.ANALYZER.ANALYZE, payload)).data,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    analyzeMutation.mutate({ message: message.trim(), consent_external_ai: consentAI });
  };

  const result = analyzeMutation.data;

  const badgeVariant = (risk: string) => {
    if (risk === 'high') return 'danger';
    if (risk === 'moderate') return 'warning';
    if (risk === 'low') return 'success';
    return 'default';
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d]">AI-Powered Scam Message Analyzer</h1>
          <p className="text-sm text-slate-600">
            Paste a suspicious SMS, WhatsApp text, or email snippet. Submitted text is never saved or logged.
          </p>
        </div>

        <Alert variant="warning" title="Safety Reminder">
          Never paste real bank passwords, CVVs, card numbers, or private OTPs. Automated analysis cannot conclusively prove whether a message is real or fake.
        </Alert>

        <Card>
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_FICTIONAL_MESSAGES.map((s) => (
                <Button key={s.label} size="sm" variant="outline" onClick={() => setMessage(s.text)}>
                  Load: {s.label}
                </Button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="scam-message-input" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Suspicious Message Text
                </label>
                <textarea
                  id="scam-message-input"
                  rows={5}
                  maxLength={5000}
                  placeholder="Paste the suspicious SMS, email, or chat message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-4 text-sm text-slate-900 focus:border-[#3b5bdb]"
                  required
                />
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAI}
                  onChange={(e) => setConsentAI(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />
                <span>
                  <strong>Optional External AI Analysis Consent:</strong> Allow sending a PII-redacted version of this message to the configured cloud AI provider for deeper explanation. If unchecked, analysis runs 100% locally using deterministic rules.
                </span>
              </label>

              <Button type="submit" size="lg" isLoading={analyzeMutation.isPending} disabled={!message.trim()}>
                <Bot className="h-5 w-5" />
                Analyze Message
              </Button>
            </form>
          </CardBody>
        </Card>

        {analyzeMutation.isError && (
          <Alert variant="error">Failed to analyze message. Please try again shortly.</Alert>
        )}

        {result && (
          <Card>
            <CardBody className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  {result.risk_level === 'high' ? (
                    <ShieldAlert className="h-6 w-6 text-[#e03131]" />
                  ) : (
                    <ShieldCheck className="h-6 w-6 text-[#3b5bdb]" />
                  )}
                  <h2 className="text-xl font-bold text-[#0f1f3d]">A. Risk Assessment: {result.risk_label}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={badgeVariant(result.risk_level)}>{result.risk_level.toUpperCase()}</Badge>
                  <Badge variant="info">
                    {result.analysis_mode === 'hybrid_ai' ? 'Rule + AI' : 'Rule-Based'}
                  </Badge>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-800">{result.summary}</p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d]">B. Warning Signs</h3>
                  {result.warning_signs.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {result.warning_signs.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">No specific warning indicators triggered.</p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d]">C. Message Analysis</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {result.message_analysis.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                  {result.ai_analysis && (
                    <div className="mt-2 rounded-lg bg-[#f0f4ff] p-3 text-xs text-[#0f1f3d]">
                      <strong>AI Context:</strong> {result.ai_analysis}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d]">D. Recommended Action</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {result.recommended_actions.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <h3 className="font-bold text-sm text-[#0f1f3d]">E. Official Verification Steps</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                    {result.verification_steps.map((v, i) => <li key={i}>{v}</li>)}
                  </ul>
                </div>
              </div>

              <Alert variant="info" title="F. Safety Disclaimer">
                {result.disclaimer}
              </Alert>
            </CardBody>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
