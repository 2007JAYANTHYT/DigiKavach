import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { Category, Module, ModuleContentSections, ProgressItem } from '../../types/learning';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Progress';
import { Alert } from '../../components/ui/Alert';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';

function parseModuleContent(raw: string): ModuleContentSections | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'what_is_this_scam' in parsed) {
      return parsed as ModuleContentSections;
    }
    return null;
  } catch {
    return null;
  }
}

export function Academy() {
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const { data: categories = [], isLoading: catsLoading, isError: catsError, refetch: refetchCats } = useQuery<Category[]>({
    queryKey: ['learning-categories', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.LEARNING.CATEGORIES}?lang=${language}`)).data,
  });

  const { data: modules = [], isLoading: modsLoading, isError: modsError, refetch: refetchMods } = useQuery<Module[]>({
    queryKey: ['learning-modules', selectedCategoryId, language],
    queryFn: async () => {
      const params = new URLSearchParams({ lang: language });
      if (selectedCategoryId) params.set('category_id', selectedCategoryId);
      return (await api.get(`${ENDPOINTS.LEARNING.MODULES}?${params.toString()}`)).data;
    },
  });

  const { data: progressList = [] } = useQuery<ProgressItem[]>({
    queryKey: ['user-progress'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.PROGRESS)).data,
  });

  const completedSet = useMemo(
    () => new Set(progressList.filter((p) => p.completed).map((p) => p.module_id)),
    [progressList]
  );

  const completeMutation = useMutation({
    mutationFn: async (moduleId: string) =>
      (await api.post(ENDPOINTS.LEARNING.PROGRESS, { module_id: moduleId, progress_percent: 100, completed: true })).data,
    onSuccess: () => {
      setFeedbackMsg(t('academy.markedComplete'));
      queryClient.invalidateQueries({ queryKey: ['user-progress'] });
      queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
    },
  });

  const sections = activeModule ? parseModuleContent(activeModule.content) : null;
  const displayedModule = activeModule ? (modules.find((m) => m.id === activeModule.id) || activeModule) : null;
  const displayedSections = displayedModule ? parseModuleContent(displayedModule.content) : sections;
  const diffLabel = (d: string) => t(`difficulty.${d}`);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('academy.title')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t('academy.subtitlePrefix')} {categories.length || 20} {t('academy.subtitleSuffix')}
            </p>
          </div>
          {displayedModule && (
            <Button variant="outline" onClick={() => { setActiveModule(null); setFeedbackMsg(''); }}>
              {t('academy.backToAll')}
            </Button>
          )}
        </div>

        {feedbackMsg && <Alert variant="success">{feedbackMsg}</Alert>}

        {displayedModule ? (
          <Card>
            <CardBody className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1c2f52] pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="info">{diffLabel(displayedModule.difficulty)}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" /> {displayedModule.duration_minutes} {t('academy.min')}
                    </span>
                    {completedSet.has(displayedModule.id) && <Badge variant="success">{t('academy.completed')}</Badge>}
                  </div>
                  <h2 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{displayedModule.title}</h2>
                </div>
                <Button
                  variant={completedSet.has(displayedModule.id) ? 'outline' : 'primary'}
                  isLoading={completeMutation.isPending}
                  onClick={() => completeMutation.mutate(displayedModule.id)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completedSet.has(displayedModule.id) ? t('academy.completed') : t('academy.markComplete')}
                </Button>
              </div>

              {displayedSections ? (
                <div className="grid gap-5">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('academy.sec1')}</h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{displayedSections.what_is_this_scam}</p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('academy.sec2')}</h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{displayedSections.how_does_it_work}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1 dark:border-amber-700/70 dark:bg-amber-950/45">
                    <h3 className="font-bold text-amber-950 dark:text-amber-100 text-sm">{t('academy.sec3')}</h3>
                    <p className="text-sm text-amber-900 dark:text-amber-200">{displayedSections.realistic_example}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('academy.sec4')}</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {displayedSections.warning_signs.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('academy.sec5')}</h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{displayedSections.manipulation_tactics}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('academy.sec6')}</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {displayedSections.protection_steps.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-2 dark:border-red-800/70 dark:bg-red-950/45">
                    <h3 className="font-bold text-red-950 dark:text-red-100 text-sm">{t('academy.sec7')}</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-red-900 dark:text-red-200">
                      {displayedSections.victim_steps.map((v, i) => <li key={i}>{v}</li>)}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{displayedModule.content}</p>
              )}
            </CardBody>
          </Card>
        ) : (
          <>
            {(catsError || modsError) && (
              <LoadErrorAlert onRetry={() => { void refetchCats(); void refetchMods(); }} />
            )}

            {catsLoading ? (
              <Spinner />
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategoryId === ''
                      ? 'bg-[#0f1f3d] text-white dark:bg-[#3b5bdb] dark:text-white'
                      : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#0e1a30] dark:border-[#243b64] dark:text-slate-200 dark:hover:bg-[#16284a]'
                  }`}
                >
                  {t('academy.allCategories')} ({categories.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedCategoryId === cat.id
                        ? 'bg-[#0f1f3d] text-white dark:bg-[#3b5bdb] dark:text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-[#0e1a30] dark:border-[#243b64] dark:text-slate-200 dark:hover:bg-[#16284a]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}

            {modsLoading ? (
              <Spinner />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {modules.map((mod) => {
                  const done = completedSet.has(mod.id);
                  return (
                    <Card key={mod.id} className="hover:border-[#3b5bdb] dark:hover:border-[#748ffc] transition-colors">
                      <CardBody className="flex h-full flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={done ? 'success' : 'info'}>
                              {done ? t('academy.completed') : diffLabel(mod.difficulty)}
                            </Badge>
                            <span className="text-xs text-slate-500 dark:text-slate-400">{mod.duration_minutes} {t('academy.min')}</span>
                          </div>
                          <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100 flex items-start gap-2">
                            <BookOpen className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc] shrink-0 mt-0.5" />
                            <span>{mod.title}</span>
                          </h2>
                        </div>
                        <Button variant="outline" onClick={() => setActiveModule(mod)}>
                          <ShieldAlert className="h-4 w-4" />
                          {t('academy.openLesson')}
                        </Button>
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
