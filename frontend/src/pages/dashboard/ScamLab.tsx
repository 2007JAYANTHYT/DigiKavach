import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, FlaskConical, ShieldCheck, XCircle } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { SimulationAttemptResult, SimulationPayload, SimulationScenario } from '../../types/features';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Progress';

function parseScenario(raw: string): SimulationPayload | null {
  try {
    return JSON.parse(raw) as SimulationPayload;
  } catch {
    return null;
  }
}

export function ScamLab() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [result, setResult] = useState<SimulationAttemptResult | null>(null);

  const { data: scenarios = [], isLoading } = useQuery<SimulationScenario[]>({
    queryKey: ['simulations'],
    queryFn: async () => (await api.get(ENDPOINTS.SIMULATIONS.LIST)).data,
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
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d]">Scam Lab — Interactive Simulator</h1>
          <p className="text-sm text-slate-600">
            Practice spotting realistic fictional scam situations safely. Never uses real bank accounts or real credentials.
          </p>
        </div>

        <Alert variant="info">
          All messages below are 100% fictional training simulations designed for cybersecurity awareness.
        </Alert>

        {isLoading ? (
          <Spinner />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Scenarios</h2>
              {scenarios.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectScenario(s.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                    activeScenario?.id === s.id
                      ? 'border-[#3b5bdb] bg-[#f0f4ff]'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge variant="info">{s.difficulty}</Badge>
                    <span className="text-xs font-semibold text-slate-600">+{s.points} pts</span>
                  </div>
                  <p className="font-bold text-sm text-[#0f1f3d]">{s.title}</p>
                  <p className="text-xs text-slate-600 mt-1">{s.description}</p>
                </button>
              ))}
            </div>

            <div className="lg:col-span-2">
              {activeScenario && payload && (
                <Card>
                  <CardBody className="space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-2">
                        <FlaskConical className="h-5 w-5 text-[#3b5bdb]" />
                        <h2 className="text-xl font-bold text-[#0f1f3d]">{activeScenario.title}</h2>
                      </div>
                      <Badge>{payload.channel}</Badge>
                    </div>

                    <div className="rounded-2xl border-2 border-slate-300 bg-slate-900 p-5 text-white space-y-2">
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        Simulated Sender: {payload.sender}
                      </p>
                      <p className="text-base leading-relaxed font-medium">{payload.fictional_message}</p>
                    </div>

                    <div className="space-y-3">
                      <p className="font-semibold text-[#0f1f3d]">How should you respond?</p>
                      {payload.choices.map((choice) => (
                        <button
                          key={choice.action}
                          type="button"
                          onClick={() => setSelectedAction(choice.action)}
                          disabled={!!result}
                          className={`w-full text-left rounded-xl border-2 p-4 text-sm font-medium transition-colors cursor-pointer ${
                            selectedAction === choice.action
                              ? 'border-[#3b5bdb] bg-[#f0f4ff] text-[#0f1f3d]'
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                          }`}
                        >
                          {choice.label}
                        </button>
                      ))}
                    </div>

                    {!result ? (
                      <Button
                        size="lg"
                        disabled={!selectedAction}
                        isLoading={submitMutation.isPending}
                        onClick={() =>
                          submitMutation.mutate({
                            scenario_id: activeScenario.id,
                            user_action: selectedAction,
                          })
                        }
                      >
                        <ShieldCheck className="h-5 w-5" />
                        Evaluate My Response
                      </Button>
                    ) : (
                      <div
                        className={`rounded-2xl border p-5 space-y-3 ${
                          result.is_correct ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-lg">
                          {result.is_correct ? (
                            <>
                              <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                              <span className="text-emerald-900">Great catch! (+{result.score} points)</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-6 w-6 text-red-700" />
                              <span className="text-red-900">Risky choice — that falls into the scam trap.</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm text-slate-800">
                          <AlertTriangle className="inline h-4 w-4 mr-1 text-amber-600" />
                          <strong>Why:</strong> {payload.explanation}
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
