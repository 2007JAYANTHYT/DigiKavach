import { useQuery } from '@tanstack/react-query';
import { Award, CheckCircle2, Lock, Trophy } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import type { AchievementItem, LeaderboardEntry } from '../../types/features';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Progress';
import { formatDate } from '../../utils/helpers';

export function Achievements() {
  const { data: achievements = [], isLoading: achLoading } = useQuery<AchievementItem[]>({
    queryKey: ['achievements'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.ACHIEVEMENTS)).data,
  });

  const { data: leaderboard = [], isLoading: lbLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ['leaderboard'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.LEADERBOARD)).data,
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#0f1f3d]">Achievements & Community Leaderboard</h1>
          <p className="text-sm text-slate-600">
            Earn badges by completing modules, quizzes, and Scam Lab simulations. Display names are masked for privacy.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#0f1f3d] flex items-center gap-2">
            <Award className="h-5 w-5 text-[#3b5bdb]" />
            Your Badges
          </h2>
          {achLoading ? (
            <Spinner />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((a) => {
                const earned = !!a.earned_at;
                return (
                  <Card key={a.id} className={earned ? 'border-emerald-300 bg-emerald-50/40' : 'opacity-80'}>
                    <CardBody className="space-y-2">
                      <div className="flex items-center justify-between">
                        {earned ? (
                          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                        ) : (
                          <Lock className="h-5 w-5 text-slate-400" />
                        )}
                        <Badge variant={earned ? 'success' : 'default'}>+{a.points} pts</Badge>
                      </div>
                      <h3 className="font-bold text-[#0f1f3d]">{a.name}</h3>
                      <p className="text-xs text-slate-600">{a.description}</p>
                      {a.earned_at && (
                        <p className="text-xs font-medium text-emerald-700">
                          Earned {formatDate(a.earned_at)}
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
          <h2 className="text-lg font-bold text-[#0f1f3d] flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            Privacy-Safe Leaderboard
          </h2>
          {lbLoading ? (
            <Spinner />
          ) : (
            <Card>
              <CardBody className="p-0 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Rank</th>
                      <th className="px-6 py-3">Learner</th>
                      <th className="px-6 py-3">Level</th>
                      <th className="px-6 py-3">Safety Score</th>
                      <th className="px-6 py-3">Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaderboard.map((row) => (
                      <tr key={row.rank} className={row.is_current_user ? 'bg-[#f0f4ff] font-semibold' : ''}>
                        <td className="px-6 py-3">#{row.rank}</td>
                        <td className="px-6 py-3">
                          {row.display_name} {row.is_current_user && <Badge variant="info">You</Badge>}
                        </td>
                        <td className="px-6 py-3">Lv. {row.level}</td>
                        <td className="px-6 py-3">{Math.round(row.overall_score)}/100</td>
                        <td className="px-6 py-3 font-bold text-[#0f1f3d]">{row.total_points}</td>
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
