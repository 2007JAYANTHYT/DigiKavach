import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, CheckCircle2, Coins, Gift, History, Printer, Sparkles } from 'lucide-react';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { useAuth } from '../../features/auth/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Spinner } from '../../components/ui/Spinner';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { formatDate } from '../../utils/helpers';

interface RewardCatalogItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  category_label?: string;
  cost_points: number;
  min_level: number;
  icon: string;
  claimed: boolean;
  claim_code: string | null;
  claimed_at: string | null;
}

interface RewardTx {
  id: string;
  amount: number;
  reason: string;
  source_type: string;
  created_at: string;
}

interface WalletResponse {
  balance: number;
  total_earned: number;
  total_spent: number;
  user_level: number;
  daily_bonus_available: boolean;
  catalog: RewardCatalogItem[];
  transactions: RewardTx[];
}

export function Rewards() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<{ variant: 'success' | 'error'; text: string } | null>(null);
  const [activeCert, setActiveCert] = useState<RewardCatalogItem | null>(null);

  const { data, isLoading, isError, refetch } = useQuery<WalletResponse>({
    queryKey: ['rewards-wallet', language],
    queryFn: async () => (await api.get(`${ENDPOINTS.REWARDS.WALLET}?lang=${language}`)).data,
  });

  const dailyMutation = useMutation({
    mutationFn: async () => (await api.post(`${ENDPOINTS.REWARDS.DAILY_BONUS}?lang=${language}`)).data,
    onSuccess: (res: { awarded: number; balance: number }) => {
      setNotice({
        variant: 'success',
        text: t('rewards.dailySuccess')
          .replace('{awarded}', String(res.awarded))
          .replace('{balance}', String(res.balance)),
      });
      queryClient.invalidateQueries({ queryKey: ['rewards-wallet'] });
    },
    onError: (err: unknown) => {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setNotice({ variant: 'error', text: detail || t('rewards.dailyError') });
    },
  });

  const redeemMutation = useMutation({
    mutationFn: async (rewardId: string) =>
      (await api.post(`${ENDPOINTS.REWARDS.REDEEM}/${rewardId}?lang=${language}`)).data,
    onSuccess: (res: { title: string; claim_code: string }) => {
      setNotice({
        variant: 'success',
        text: t('rewards.redeemSuccess')
          .replace('{title}', res.title)
          .replace('{code}', res.claim_code),
      });
      queryClient.invalidateQueries({ queryKey: ['rewards-wallet'] });
    },
    onError: (err: unknown) => {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setNotice({ variant: 'error', text: detail || t('rewards.redeemError') });
    },
  });

  const displayedCert = activeCert
    ? (data?.catalog.find((c) => c.id === activeCert.id) || activeCert)
    : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('rewards.title')}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t('rewards.subtitle')}</p>
          </div>
          <Button
            variant={data?.daily_bonus_available ? 'secondary' : 'outline'}
            disabled={!data?.daily_bonus_available}
            isLoading={dailyMutation.isPending}
            onClick={() => dailyMutation.mutate()}
          >
            <Sparkles className="h-4 w-4" />
            {data?.daily_bonus_available ? t('rewards.claimDaily') : t('rewards.dailyClaimed')}
          </Button>
        </div>

        {notice && <Alert variant={notice.variant}>{notice.text}</Alert>}

        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card variant="navy">
                <CardBody className="space-y-1">
                  <div className="flex items-center gap-2 text-[#bac8ff] text-xs font-bold uppercase tracking-wider">
                    <Coins className="h-4 w-4 text-amber-400" />
                    {t('rewards.availableBalance')}
                  </div>
                  <p className="text-4xl font-extrabold text-white">{data?.balance ?? 0}</p>
                  <p className="text-xs text-slate-300">
                    {t('rewards.coinsLevel').replace('{level}', String(data?.user_level ?? 1))}
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('rewards.lifetimeEarned')}</p>
                  <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">+{data?.total_earned ?? 0}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t('rewards.earnedSub')}</p>
                </CardBody>
              </Card>

              <Card>
                <CardBody className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t('rewards.totalRedeemed')}</p>
                  <p className="text-3xl font-bold text-[#0f1f3d] dark:text-slate-100">{data?.total_spent ?? 0}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {(data?.catalog || []).filter((c) => c.claimed).length} {t('rewards.unlockedSuffix')}
                  </p>
                </CardBody>
              </Card>
            </div>

            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100 flex items-center gap-2">
                <Gift className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                {t('rewards.catalogTitle')}
              </h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {(data?.catalog || []).map((item) => {
                  const canAfford = (data?.balance ?? 0) >= item.cost_points;
                  const levelMet = (data?.user_level ?? 1) >= item.min_level;
                  return (
                    <Card key={item.id} variant={item.claimed ? 'success' : 'default'}>
                      <CardBody className="flex h-full flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={item.category === 'certificate' ? 'info' : 'default'}>
                              {item.category_label || item.category.toUpperCase()}
                            </Badge>
                            <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                              {item.cost_points} {t('rewards.coinsUnit')}
                            </span>
                          </div>
                          <h3 className="font-bold text-[#0f1f3d] dark:text-slate-100 flex items-start gap-2">
                            <Award className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc] shrink-0 mt-0.5" />
                            <span>{item.title}</span>
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.description}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t('rewards.requiresLevel').replace('{level}', String(item.min_level))}
                          </p>
                        </div>

                        {item.claimed ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>{t('rewards.codeLabel')} {item.claim_code}</span>
                            </div>
                            {item.category === 'certificate' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="w-full"
                                onClick={() => setActiveCert(item)}
                              >
                                <Printer className="h-4 w-4" />
                                {t('rewards.viewCert')}
                              </Button>
                            )}
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant={canAfford && levelMet ? 'primary' : 'outline'}
                            disabled={!canAfford || !levelMet || redeemMutation.isPending}
                            onClick={() => redeemMutation.mutate(item.id)}
                          >
                            {!levelMet
                              ? t('rewards.unlockAtLevel').replace('{level}', String(item.min_level))
                              : !canAfford
                                ? t('rewards.needMoreCoins').replace('{count}', String(item.cost_points - (data?.balance ?? 0)))
                                : t('rewards.redeemCoins').replace('{count}', String(item.cost_points))}
                          </Button>
                        )}
                      </CardBody>
                    </Card>
                  );
                })}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#0f1f3d] dark:text-slate-100 flex items-center gap-2">
                <History className="h-5 w-5 text-[#3b5bdb] dark:text-[#74c0fc]" />
                {t('rewards.ledgerTitle')}
              </h2>
              <Card>
                <CardBody className="divide-y divide-slate-100 dark:divide-[#1c2f52] p-0">
                  {(data?.transactions || []).length === 0 ? (
                    <p className="p-6 text-sm text-slate-500 dark:text-slate-400">{t('rewards.noTx')}</p>
                  ) : (
                    (data?.transactions || []).map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between px-6 py-3 text-sm">
                        <div>
                          <p className="font-medium text-[#0f1f3d] dark:text-slate-100">{tx.reason}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(tx.created_at)}</p>
                        </div>
                        <span
                          className={`font-bold ${
                            tx.amount >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </span>
                      </div>
                    ))
                  )}
                </CardBody>
              </Card>
            </section>
          </>
        )}

        <Modal
          isOpen={!!displayedCert}
          onClose={() => setActiveCert(null)}
          title={t('rewards.certModalTitle')}
        >
          {displayedCert && (
            <div className="space-y-4 text-center border-4 border-double border-[#0f1f3d] dark:border-[#748ffc] rounded-xl p-6 bg-slate-50 dark:bg-[#091326]">
              <p className="text-xs font-bold uppercase tracking-widest text-[#3b5bdb] dark:text-[#74c0fc]">
                {t('rewards.certProgram')}
              </p>
              <h3 className="text-xl font-extrabold text-[#0f1f3d] dark:text-slate-100">{displayedCert.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t('rewards.certAwardedTo')}</p>
              <p className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{user?.name || t('rewards.learnerFallback')}</p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {t('rewards.certVerifCode')} {displayedCert.claim_code}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('rewards.certFooter')}</p>
              <div className="pt-2">
                <Button size="sm" variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4" />
                  {t('rewards.printBtn')}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
