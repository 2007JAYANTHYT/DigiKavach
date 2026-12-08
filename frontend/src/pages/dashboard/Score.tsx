import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { DashboardData } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { Progress, Spinner } from '../../components/ui/Progress';
import { Button } from '../../components/ui/Button';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';

export function Score() {
  const { language, t } = useLanguage();
  const { data, isLoading, isError, refetch } = useQuery<DashboardData>({
    queryKey: ['user-dashboard', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.USERS.DASHBOARD}?lang=${language}`)).data,
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('score.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('score.subtitle')}</p>
        </div>

        <Alert variant="warning" title={t('score.disclaimerTitle')}>
          {t('score.disclaimerBody')}
        </Alert>

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <Card variant="navy">
              <CardBody className="space-y-3">
                <div className="flex items-center gap-2 text-[#bac8ff]">
                  <TrendingUp className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">{t('score.overallScore')}</span>
                </div>
                <p className="text-5xl font-black text-white">{Math.round(data?.score.overall_score || 0)} / 100</p>
                <p className="text-sm text-slate-300">
                  {t('score.levelTotal')
                    .replace('{level}', String(data?.score.level || 1))
                    .replace('{points}', String(data?.score.total_points || 0))}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-4">
                <h2 className="font-bold text-[#0f1f3d] dark:text-slate-100">{t('score.breakdownTitle')}</h2>
                <Progress value={data?.score.quiz_score || 0} label={t('score.quizWeight')} />
                <Progress value={data?.score.simulation_score || 0} label={t('score.simWeight')} />
                <Progress
                  value={data?.score.modules_completed || 0}
                  max={20}
                  label={t('score.academyModules').replace('{done}', String(data?.score.modules_completed || 0))}
                />
                <div className="pt-2">
                  <Link to="/dashboard/academy">
                    <Button size="sm" variant="outline">
                      <BookOpen className="h-4 w-4" />
                      {t('score.continueLearning')}
                    </Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
