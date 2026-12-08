import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, HelpCircle, History, Shuffle, XCircle } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { Category } from '../../types/learning';
import type { QuizAttemptResult, QuizQuestion } from '../../types/quiz';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { formatDate } from '../../utils/helpers';

export function Quiz() {
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const [categoryId, setCategoryId] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [randomSeed, setRandomSeed] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizAttemptResult | null>(null);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['learning-categories', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.LEARNING.CATEGORIES}?lang=${language}`)).data,
  });

  const { data: questions = [], isLoading, isError, refetch } = useQuery<QuizQuestion[]>({
    queryKey: ['quizzes', language, categoryId, difficulty, randomSeed],
    queryFn: async () => {
      const params = new URLSearchParams({ lang: language, limit: '10' });
      if (categoryId) params.set('category_id', categoryId);
      if (difficulty) params.set('difficulty', difficulty);
      if (randomSeed > 0) params.set('randomize', 'true');
      return (await api.get(`${ENDPOINTS.QUIZ.LIST}?${params.toString()}`)).data;
    },
  });

  const { data: history = [] } = useQuery<QuizAttemptResult[]>({
    queryKey: ['quiz-history'],
    queryFn: async () => (await api.get(ENDPOINTS.QUIZ.HISTORY)).data,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const responses = Object.entries(answers).map(([question_id, selected_option_id]) => ({
        question_id,
        selected_option_id,
      }));
      const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      return (
        await api.post(ENDPOINTS.QUIZ.ATTEMPTS, {
          category_id: categoryId || null,
          responses,
          time_taken_seconds: seconds,
          language,
        })
      ).data;
    },
    onSuccess: (data: QuizAttemptResult) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ['quiz-history'] });
      queryClient.invalidateQueries({ queryKey: ['user-dashboard'] });
    },
  });

  const resetAttempt = (shuffle = false) => {
    setResult(null);
    setAnswers({});
    setStartedAt(Date.now());
    if (shuffle) setRandomSeed((s) => s + 1);
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('quiz.title')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('quiz.subtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => resetAttempt(true)}>
              <Shuffle className="h-4 w-4" />
              {t('quiz.randomChallenge')}
            </Button>
            {result && (
              <Button variant="secondary" onClick={() => resetAttempt(false)}>
                {t('quiz.retakeQuiz')}
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label={t('quiz.filterCategory')}
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              resetAttempt(false);
            }}
          >
            <option value="">{t('quiz.allCategories')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>

          <Select
            label={t('quiz.filterDifficulty')}
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              resetAttempt(false);
            }}
          >
            <option value="">{t('quiz.allLevels')}</option>
            <option value="beginner">{t('difficulty.beginner')}</option>
            <option value="intermediate">{t('difficulty.intermediate')}</option>
            <option value="advanced">{t('difficulty.advanced')}</option>
          </Select>
        </div>

        {result && (
          <Card variant="info">
            <CardBody className="space-y-2">
              <h2 className="text-xl font-bold text-[#0f1f3d] dark:text-slate-100">
                {t('quiz.resultLabel')} {result.correct_answers} / {result.total_questions} {t('quiz.correctWord')} ({Math.round(result.score)}%)
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {t('quiz.completedIn').replace('{seconds}', String(result.time_taken_seconds))}
              </p>
            </CardBody>
          </Card>
        )}

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const fb = result?.feedback.find((f) => f.question_id === q.id);
              return (
                <Card key={q.id}>
                  <CardBody className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t('quiz.questionLabel')} {idx + 1} {t('quiz.ofLabel')} {questions.length}
                      </span>
                      <Badge variant="info">{t(`difficulty.${q.difficulty}`)}</Badge>
                    </div>
                    <p className="font-semibold text-[#0f1f3d] dark:text-slate-100 flex items-start gap-2">
                      <HelpCircle className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc] shrink-0 mt-0.5" />
                      <span>{q.question_text}</span>
                    </p>
                    <div className="grid gap-2">
                      {q.options.map((opt) => {
                        const isSelected = answers[q.id] === opt.id;
                        const isCorrectOpt = fb?.correct_option_id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={!!result}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                            className={`text-left rounded-xl border px-4 py-3 text-sm transition-colors cursor-pointer ${
                              fb
                                ? isCorrectOpt
                                  ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-100'
                                  : isSelected
                                    ? 'border-red-400 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/60 dark:text-red-100'
                                    : 'border-slate-200 bg-white text-slate-600 dark:border-[#1f3358] dark:bg-[#091326] dark:text-slate-300'
                                : isSelected
                                  ? 'border-[#3b5bdb] bg-[#f0f4ff] font-semibold text-[#0f1f3d] dark:border-[#748ffc] dark:bg-[#16284a] dark:text-slate-100'
                                  : 'border-slate-200 hover:bg-slate-50 text-slate-800 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-200 dark:hover:bg-[#16294b]'
                            }`}
                          >
                            {opt.option_text}
                          </button>
                        );
                      })}
                    </div>
                    {fb && (
                      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 dark:bg-[#111f38] dark:text-slate-200 flex items-start gap-2">
                        {fb.is_correct ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                        <span>{fb.explanation}</span>
                      </div>
                    )}
                  </CardBody>
                </Card>
              );
            })}

            {!result && questions.length > 0 && (
              <Button
                size="lg"
                disabled={answeredCount === 0}
                isLoading={submitMutation.isPending}
                onClick={() => submitMutation.mutate()}
              >
                {t('quiz.submitQuiz')} ({answeredCount}/{questions.length} {t('quiz.answeredWord')})
              </Button>
            )}
          </div>
        )}

        {history.length > 0 && (
          <Card>
            <CardBody className="space-y-3">
              <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100 flex items-center gap-2">
                <History className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                {t('quiz.prevAttempts')}
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-[#1c2f52] text-sm">
                {history.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2.5">
                    <span className="text-slate-600 dark:text-slate-300">{formatDate(item.created_at)}</span>
                    <span className="font-semibold text-[#0f1f3d] dark:text-slate-100">
                      {item.correct_answers}/{item.total_questions} ({Math.round(item.score)}%)
                    </span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
