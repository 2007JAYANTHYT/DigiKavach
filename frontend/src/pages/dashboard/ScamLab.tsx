import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, FlaskConical, ShieldCheck, XCircle } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { SimulationAttemptResult, SimulationPayload, SimulationScenario } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';

function parseScenario(raw: string): SimulationPayload | null {
  try {
    return JSON.parse(raw) as SimulationPayload;
  } catch {
    return null;
  }
}

export function ScamLab() {
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [result, setResult] = useState<SimulationAttemptResult | null>(null);

  const { data: scenarios = [], isLoading, isError, refetch } = useQuery<SimulationScenario[]>({
    queryKey: ['simulations', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.SIMULATIONS.LIST}?lang=${language}`)).data,
  });

  const activeScenario = scenarios.find((s) => s.id === activeId) || scenarios[0] || null;
  const payload = activeScenario ? parseScenario(activeScenario.scenario_data) : null;

  const submitMutation = useMutation({
    mutationFn: async (req: { scenario_id: string; user_action: string }) =>
      (await api.post(ENDPOINTS.SIMULATIONS.ATTEMPTS, { ...req, time_taken_seconds: 15 })).data,
    onSuccess: (data: SimulationAttemptResult) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
    },
  });

  const handleSelectScenario = (id: string) => {
    setActiveId(id);
    setSelectedAction('');
    setResult(null);
    submitMutation.reset();
  };

  const submitErrorDetail = (
    submitMutation.error as { response?: { data?: { detail?: string } } } | null
  )?.response?.data?.detail;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('scamLab.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('scamLab.subtitle')}</p>
        </div>

        <Alert variant="info">{t('scamLab.disclaimer')}</Alert>

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('scamLab.scenarios')}</h2>
              {scenarios.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectScenario(s.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                    activeScenario?.id === s.id
                      ? 'border-[#3b5bdb] bg-[#f0f4ff] dark:border-[#748ffc] dark:bg-[#16284a]'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-[#1f3358] dark:bg-[#0e1a30] dark:hover:bg-[#152544]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge variant="info">{t(`difficulty.${s.difficulty}`)}</Badge>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t('scamLab.ptsPrefix')}{s.points} {t('scamLab.ptsUnit')}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-[#0f1f3d] dark:text-slate-100">{s.title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{s.description}</p>
                </button>
              ))}
            </div>

            <div className="lg:col-span-2">
              {activeScenario && !payload && (
                <Card>
                  <CardBody>
                    <Alert variant="error">{t('common.loadError')}</Alert>
                  </CardBody>
                </Card>
              )}
              {activeScenario && payload && (
                <Card>
                  <CardBody className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1c2f52] pb-4">
                      <div className="flex items-center gap-2">
                        <FlaskConical className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                        <h2 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">{activeScenario.title}</h2>
                      </div>
                      <Badge>{payload.channel}</Badge>
                    </div>

                    <div className="rounded-2xl border-2 border-slate-300 bg-slate-900 p-5 text-white space-y-2 dark:border-[#2a4370] dark:bg-[#070f1f]">
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        {t('scamLab.simulatedSender')} {payload.sender}
                      </p>
                      <p className="text-base leading-relaxed font-medium text-white">{payload.fictional_message}</p>
                    </div>

                    <div className="space-y-3">
                      <p className="font-semibold text-[#0f1f3d] dark:text-slate-100">{t('scamLab.howRespond')}</p>
                      {payload.choices.map((choice) => (
                        <button
                          key={choice.action}
                          type="button"
                          onClick={() => {
                            setSelectedAction(choice.action);
                            if (submitMutation.isError) submitMutation.reset();
                          }}
                          disabled={!!result || submitMutation.isPending}
                          className={`w-full text-left rounded-xl border-2 p-4 text-sm font-medium transition-colors cursor-pointer ${
                            selectedAction === choice.action
                              ? 'border-[#3b5bdb] bg-[#f0f4ff] text-[#0f1f3d] dark:border-[#748ffc] dark:bg-[#16284a] dark:text-slate-100'
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-200 dark:hover:border-[#3b5bdb]'
                          }`}
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>

                    {!result ? (
                      <div className="space-y-3">
                        {submitMutation.isError && (
                          <Alert variant="error">
                            {submitErrorDetail || t('common.loadError')}
                          </Alert>
                        )}
                        <Button
                          size="lg"
                          disabled={!selectedAction || submitMutation.isPending}
                          isLoading={submitMutation.isPending}
                          onClick={() => {
                            if (!selectedAction || submitMutation.isPending) return;
                            submitMutation.mutate({
                              scenario_id: activeScenario.id,
                              user_action: selectedAction,
                            });
                          }}
                        >
                          <ShieldCheck className="h-5 w-5" />
                          {t('scamLab.evaluateBtn')}
                        </Button>
                      </div>
                    ) : (
                      <div
                        className={`rounded-2xl border p-5 space-y-3 ${
                          result.is_correct
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-700/80 dark:bg-emerald-950/50 dark:text-emerald-100'
                            : 'border-red-300 bg-red-50 text-red-950 dark:border-red-700/80 dark:bg-red-950/50 dark:text-red-100'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-lg">
                          {result.is_correct ? (
                            <>
                              <CheckCircle2 className="h-6 w-6 text-emerald-700 dark:text-emerald-300" />
                              <span className="text-emerald-900 dark:text-emerald-100">
                                {t('scamLab.greatCatch')} (+{result.score} {t('scamLab.pointsLabel')})
                              </span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-6 w-6 text-red-700 dark:text-red-300" />
                              <span className="text-red-900 dark:text-red-100">{t('scamLab.riskyChoice')}</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm text-slate-800 dark:text-slate-100">
                          <AlertTriangle className="inline h-4 w-4 mr-1 text-amber-600 dark:text-amber-400" />
                          <strong>{t('scamLab.whyLabel')}</strong> {payload.explanation}
                        </p>
                      </div>
                    )}
                  </CardBody>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
