import { useQuery } from '@tanstack/react-query';
import { Award, CheckCircle2, Lock, Trophy } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { AchievementItem, LeaderboardEntry } from '../../types/features';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { formatDate } from '../../utils/helpers';

export function Achievements() {
  const { language, t } = useLanguage();

  const { data: achievements = [], isLoading: achLoading, isError: achError, refetch: refetchAch } = useQuery<AchievementItem[]>({
    queryKey: ['achievements', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.USERS.ACHIEVEMENTS}?lang=${language}`)).data,
  });

  const { data: leaderboard = [], isLoading: lbLoading, isError: lbError, refetch: refetchLb } = useQuery<LeaderboardEntry[]>({
    queryKey: ['leaderboard'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.LEADERBOARD)).data,
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('achievements.title')}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('achievements.subtitle')}</p>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100 flex items-center gap-2">
            <Award className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
            {t('achievements.yourBadges')}
          </h2>
          {achLoading ? (
            <Spinner />
          ) : achError ? (
            <LoadErrorAlert onRetry={() => void refetchAch()} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((a) => {
                const earned = !!a.earned_at;
                return (
                  <Card key={a.id} variant={earned ? 'success' : 'default'} className={earned ? '' : 'opacity-85'}>
                    <CardBody className="space-y-2">
                      <div className="flex items-center justify-between">
                        {earned ? (
                          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Lock className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                        )}
                        <Badge variant={earned ? 'success' : 'default'}>+{a.points} {t('achievements.ptsUnit')}</Badge>
                      </div>
                      <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100">{a.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{a.description}</p>
                      {a.earned_at && (
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          {t('achievements.earnedLabel')} {formatDate(a.earned_at)}
                        </p>
                      )}
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            {t('achievements.leaderboardTitle')}
          </h2>
          {lbLoading ? (
            <Spinner />
          ) : lbError ? (
            <LoadErrorAlert onRetry={() => void refetchLb()} />
          ) : (
            <Card>
              <CardBody className="p-0 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-[#1f3358] dark:bg-[#091326] dark:text-slate-400">
                    <tr>
                      <th className="px-6 py-3">{t('achievements.colRank')}</th>
                      <th className="px-6 py-3">{t('achievements.colLearner')}</th>
                      <th className="px-6 py-3">{t('achievements.colLevel')}</th>
                      <th className="px-6 py-3">{t('achievements.colScore')}</th>
                      <th className="px-6 py-3">{t('achievements.colPoints')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1c2f52]">
                    {leaderboard.map((row) => (
                      <tr key={row.rank} className={row.is_current_user ? 'bg-[#f0f4ff] dark:bg-[#16284a] font-semibold' : ''}>
                        <td className="px-6 py-3 text-slate-800 dark:text-slate-200">#{row.rank}</td>
                        <td className="px-6 py-3 text-slate-900 dark:text-slate-100">
                          {row.display_name} {row.is_current_user && <Badge variant="info">{t('achievements.youBadge')}</Badge>}
                        </td>
                        <td className="px-6 py-3 text-slate-700 dark:text-slate-300">{t('achievements.lvPrefix')} {row.level}</td>
                        <td className="px-6 py-3 text-slate-700 dark:text-slate-300">{Math.round(row.overall_score)}/100</td>
                        <td className="px-6 py-3 font-bold text-[#0f1f3d] dark:text-slate-100">{row.total_points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardBody>
            </Card>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
