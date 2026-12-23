import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, BookOpen, Bot, Flame, FlaskConical, Gift, HelpCircle, Link2, PhoneCall, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { DashboardData } from '../../types/features';
import { useAuth } from '../../features/auth/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Progress, Spinner } from '../../components/ui/Progress';
import { Alert } from '../../components/ui/Alert';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';

export function Dashboard() {
  const { user } = useAuth();
  const { language, t } = useLanguage();

  const { data, isLoading, isError, refetch } = useQuery<DashboardData>({
    queryKey: ['user-dashboard', language],
    queryFn: async () => {
      const res = await api.get(`${ENDPOINTS.USERS.DASHBOARD}?lang=${language}`);
      return res.data;
    },
  });

  const tools = [
    { to: '/dashboard/academy', title: t('nav.academy'), desc: t('dashboard.descAcademy'), icon: BookOpen },
    { to: '/dashboard/scam-lab', title: t('nav.scamLab'), desc: t('dashboard.descScamLab'), icon: FlaskConical },
    { to: '/dashboard/analyzer', title: t('nav.analyzer'), desc: t('dashboard.descAnalyzer'), icon: Bot },
    { to: '/dashboard/link-detector', title: t('nav.linkDetector'), desc: t('dashboard.descLinkDetector'), icon: Link2 },
    { to: '/dashboard/quiz', title: t('nav.quiz'), desc: t('dashboard.descQuiz'), icon: HelpCircle },
    { to: '/dashboard/score', title: t('nav.score'), desc: t('dashboard.descScore'), icon: TrendingUp },
    { to: '/dashboard/rewards', title: t('nav.rewards'), desc: t('dashboard.descRewards'), icon: Gift },
    { to: '/dashboard/emergency', title: t('nav.emergency'), desc: t('dashboard.descEmergency'), icon: PhoneCall, danger: true },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0b132b] dark:text-slate-100">
              {t('dashboard.welcome')}, {user?.name || t('dashboard.learnerFallback')}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('app.tagline')}</p>
          </div>
        </div>

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card variant="navy">
                <CardBody className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    {t('dashboard.scoreLabel')}
                  </p>
                  <p className="text-4xl font-extrabold text-white">{Math.round(data?.score.overall_score || 0)}/100</p>
                  <p className="text-xs text-slate-300">
                    {t('dashboard.levelPrefix')} {data?.score.level || 1} • {data?.score.total_points || 0} {t('dashboard.ptsLabel')}
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('dashboard.modulesDone')}
                  </p>
                  <p className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{data?.score.modules_completed || 0} / 20</p>
                  <Progress value={data?.score.modules_completed || 0} max={20} />
                </CardBody>
              </Card>

              <Card>
                <CardBody className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('dashboard.quizAvg')}
                  </p>
                  <p className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{Math.round(data?.score.quiz_score || 0)}%</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('dashboard.simAvgLabel')} {Math.round(data?.score.simulation_score || 0)}%
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('dashboard.streak')}
                  </p>
                  <div className="flex items-center gap-2">
                    <Flame className="h-7 w-7 text-amber-500" />
                    <p className="text-3xl font-bold text-[#0b132b] dark:text-slate-100">{data?.streak || 0}</p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <Award className="inline h-3.5 w-3.5 mr-1 text-indigo-600 dark:text-sky-300" />
                    {(data?.achievements || []).filter((a) => a.earned_at).length} {t('dashboard.badgesEarnedLabel')}
                  </p>
                </CardBody>
              </Card>
            </div>

            <Alert variant="info">{t('dashboard.scoreDisclaimer')}</Alert>
          </>
        )}

        <div>
          <h2 className="text-lg font-bold text-[#0b132b] dark:text-slate-100 mb-4">{t('dashboard.quickActions')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link key={tool.to} to={tool.to}>
                  <Card className="dk-card-interactive h-full hover:border-indigo-500/60 dark:hover:border-sky-400/50">
                    <CardBody className="space-y-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          tool.danger
                            ? 'bg-red-50 text-[#e03131] dark:bg-red-950/60 dark:text-red-300'
                            : 'bg-indigo-50 text-indigo-700 dark:bg-[#132247] dark:text-sky-300'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-bold text-[#0b132b] dark:text-slate-100">{tool.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{tool.desc}</p>
                    </CardBody>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
