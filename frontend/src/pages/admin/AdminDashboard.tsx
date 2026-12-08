import { useQuery } from '@tanstack/react-query';
import { Activity, BookOpen, HelpCircle, Users } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { useLanguage } from '../../hooks/useLanguage';

interface AnalyticsData {
  total_users: number;
  active_users: number;
  total_quiz_attempts: number;
  total_simulation_attempts: number;
  avg_quiz_score: number;
  categories_count: number;
  modules_count: number;
}

export function AdminDashboard() {
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useQuery<AnalyticsData>({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get(ENDPOINTS.ADMIN.ANALYTICS)).data,
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('adminConsole.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t('adminConsole.subtitle')}
          </p>
        </div>

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardBody className="space-y-1">
                <Users className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{t('adminConsole.regUsers')}</p>
                <p className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{data?.total_users ?? 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data?.active_users ?? 0} {t('adminConsole.activeSuffix')}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-1">
                <BookOpen className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{t('adminConsole.academyContent')}</p>
                <p className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{data?.modules_count ?? 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('adminConsole.catsAcross').replace('{count}', String(data?.categories_count ?? 0))}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-1">
                <HelpCircle className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{t('adminConsole.quizAttempts')}</p>
                <p className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{data?.total_quiz_attempts ?? 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('adminConsole.avgScore').replace('{score}', String(data?.avg_quiz_score ?? 0))}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-1">
                <Activity className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">{t('adminConsole.simAttempts')}</p>
                <p className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{data?.total_simulation_attempts ?? 0}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t('adminConsole.trainingCompletions')}</p>
              </CardBody>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
