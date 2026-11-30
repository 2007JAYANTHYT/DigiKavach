import { useQuery } from '@tanstack/react-query';
import { Activity, BookOpen, HelpCircle, Users } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Progress';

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
  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get(ENDPOINTS.ADMIN.ANALYTICS)).data,
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d]">Admin Platform Analytics</h1>
          <p className="text-sm text-slate-600">
            Live database metrics — strictly derived from actual user and content records.
          </p>
        </div>

        {isLoading ? (
          <Spinner />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardBody className="space-y-1">
                <Users className="h-5 w-5 text-[#3b5bdb]" />
                <p className="text-xs font-semibold uppercase text-slate-500">Registered Users</p>
                <p className="text-3xl font-bold text-[#0f1f3d]">{data?.total_users ?? 0}</p>
                <p className="text-xs text-slate-500">{data?.active_users ?? 0} active accounts</p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-1">
                <BookOpen className="h-5 w-5 text-[#3b5bdb]" />
                <p className="text-xs font-semibold uppercase text-slate-500">Academy Content</p>
                <p className="text-3xl font-bold text-[#0f1f3d]">{data?.modules_count ?? 0}</p>
                <p className="text-xs text-slate-500">Across {data?.categories_count ?? 0} categories</p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-1">
                <HelpCircle className="h-5 w-5 text-[#3b5bdb]" />
                <p className="text-xs font-semibold uppercase text-slate-500">Quiz Attempts</p>
                <p className="text-3xl font-bold text-[#0f1f3d]">{data?.total_quiz_attempts ?? 0}</p>
                <p className="text-xs text-slate-500">Avg score: {data?.avg_quiz_score ?? 0}%</p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-1">
                <Activity className="h-5 w-5 text-[#3b5bdb]" />
                <p className="text-xs font-semibold uppercase text-slate-500">Scam Lab Attempts</p>
                <p className="text-3xl font-bold text-[#0f1f3d]">{data?.total_simulation_attempts ?? 0}</p>
                <p className="text-xs text-slate-500">Interactive training completions</p>
              </CardBody>
            </Card>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
