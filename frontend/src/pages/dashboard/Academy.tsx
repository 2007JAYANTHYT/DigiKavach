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
  const { language } = useLanguage();
  const queryClient = useQueryClient();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [activeModule, setActiveModule] = useState<Module | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const { data: categories = [], isLoading: catsLoading } = useQuery<Category[]>({
    queryKey: ['learning-categories'],
    queryFn: async () => (await api.get(ENDPOINTS.LEARNING.CATEGORIES)).data,
  });

  const { data: modules = [], isLoading: modsLoading } = useQuery<Module[]>({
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
      setFeedbackMsg('Module marked complete! Your Cyber Safety Score has been updated.');
      queryClient.invalidateQueries({ queryKey: ['user-progress'] });
      queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
    },
  });

  const sections = activeModule ? parseModuleContent(activeModule.content) : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1f3d]">Cyber Safety Academy</h1>
            <p className="text-sm text-slate-600">
              Explore structured educational guides across {categories.length || 20} digital fraud categories.
            </p>
          </div>
          {activeModule && (
            <Button variant="outline" onClick={() => { setActiveModule(null); setFeedbackMsg(''); }}>
              Back to All Modules
            </Button>
          )}
        </div>

        {feedbackMsg && <Alert variant="success">{feedbackMsg}</Alert>}

        {activeModule ? (
          <Card>
            <CardBody className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="info">{activeModule.difficulty}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {activeModule.duration_minutes} min
                    </span>
                    {completedSet.has(activeModule.id) && <Badge variant="success">Completed</Badge>}
                  </div>
                  <h2 className="text-2xl font-bold text-[#0f1f3d]">{activeModule.title}</h2>
                </div>
                <Button
                  variant={completedSet.has(activeModule.id) ? 'outline' : 'primary'}
                  isLoading={completeMutation.isPending}
                  onClick={() => completeMutation.mutate(activeModule.id)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completedSet.has(activeModule.id) ? 'Completed' : 'Mark Module Complete'}
                </Button>
              </div>

              {sections ? (
                <div className="grid gap-5">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#0f1f3d]">1. What is this scam?</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{sections.what_is_this_scam}</p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#0f1f3d]">2. How does it work?</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{sections.how_does_it_work}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1">
                    <h3 className="font-bold text-amber-950 text-sm">3. Realistic Fictional Example</h3>
                    <p className="text-sm text-amber-900">{sections.realistic_example}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-[#0f1f3d]">4. Common Warning Signs</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {sections.warning_signs.map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-[#0f1f3d]">5. How Scammers Manipulate Victims</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{sections.manipulation_tactics}</p>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-[#0f1f3d]">6. How to Protect Yourself</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                      {sections.protection_steps.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-2">
                    <h3 className="font-bold text-red-950 text-sm">7. What to Do If Targeted or Affected</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-red-900">
                      {sections.victim_steps.map((v, i) => <li key={i}>{v}</li>)}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-700 whitespace-pre-line">{activeModule.content}</p>
              )}
            </CardBody>
          </Card>
        ) : (
          <>
            {catsLoading ? (
              <Spinner />
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategoryId === ''
                      ? 'bg-[#0f1f3d] text-white'
                      : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  All Categories ({categories.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedCategoryId === cat.id
                        ? 'bg-[#0f1f3d] text-white'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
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
                    <Card key={mod.id} className="hover:border-[#3b5bdb] transition-colors">
                      <CardBody className="flex h-full flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={done ? 'success' : 'info'}>
                              {done ? 'Completed' : mod.difficulty}
                            </Badge>
                            <span className="text-xs text-slate-500">{mod.duration_minutes} min</span>
                          </div>
                          <h2 className="text-lg font-bold text-[#0f1f3d] flex items-start gap-2">
                            <BookOpen className="h-5 w-5 text-[#3b5bdb] shrink-0 mt-0.5" />
                            <span>{mod.title}</span>
                          </h2>
                        </div>
                        <Button variant="outline" onClick={() => setActiveModule(mod)}>
                          <ShieldAlert className="h-4 w-4" />
                          Open Lesson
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
