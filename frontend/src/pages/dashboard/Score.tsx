import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { DashboardData } from '../../types/features';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { Progress, Spinner } from '../../components/ui/Progress';
import { Button } from '../../components/ui/Button';

export function Score() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['user-dashboard'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.DASHBOARD)).data,
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d]">Educational Cyber Safety Score</h1>
          <p className="text-sm text-slate-600">
            Measured from your actual quiz accuracy, Scam Lab performance, and completed Academy modules.
          </p>
        </div>

        <Alert variant="warning" title="Educational Performance Only">
          This score measures your training progress on DigiKavach. It does not audit or guarantee the real-world security of your bank accounts or devices.
        </Alert>

        {isLoading ? (
          <Spinner />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-[#0f1f3d] text-white border-[#0f1f3d]">
              <CardBody className="space-y-3">
                <div className="flex items-center gap-2 text-[#bac8ff]">
                  <TrendingUp className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Overall Score</span>
                </div>
                <p className="text-5xl font-black">{Math.round(data?.score.overall_score || 0)} / 100</p>
                <p className="text-sm text-slate-300">
                  Level {data?.score.level || 1} • {data?.score.total_points || 0} Total Points
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="space-y-4">
                <h2 className="font-bold text-[#0f1f3d]">Performance Breakdown</h2>
                <Progress value={data?.score.quiz_score || 0} label="Quiz Accuracy (40% weight)" />
                <Progress value={data?.score.simulation_score || 0} label="Scam Lab Accuracy (30% weight)" />
                <Progress
                  value={data?.score.modules_completed || 0}
                  max={20}
                  label={`Academy Modules (${data?.score.modules_completed || 0}/20)`}
                />
                <div className="pt-2">
                  <Link to="/dashboard/academy">
                    <Button size="sm" variant="outline">
                      <BookOpen className="h-4 w-4" />
                      Continue Learning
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
