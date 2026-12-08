import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../features/auth/useAuth';
import { useLanguage } from '../../hooks/useLanguage';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';

interface ProfileData {
  phone: string | null;
  city: string | null;
  state: string | null;
  age_group: string | null;
}

export function Profile() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [saved, setSaved] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery<ProfileData>({
    queryKey: ['user-profile'],
    queryFn: async () => (await api.get(ENDPOINTS.USERS.PROFILE)).data,
  });

  useEffect(() => {
    if (data) {
      setCity(data.city || '');
      setStateName(data.state || '');
      setAgeGroup(data.age_group || '');
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: async () =>
      (await api.patch(ENDPOINTS.USERS.PROFILE, { city, state: stateName, age_group: ageGroup })).data,
    onSuccess: () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  const roleLabel =
    user?.role === 'senior'
      ? t('authExtra.roleSenior')
      : user?.role === 'general'
        ? t('authExtra.roleGeneral')
        : user?.role === 'admin'
          ? t('authExtra.roleAdmin')
          : t('authExtra.roleStudent');

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('profile.title')}</h1>

        {saved && <Alert variant="success">{t('profile.savedMsg')}</Alert>}

        <Card>
          <CardBody className="space-y-4">
            <div className="grid gap-2 border-b border-slate-100 dark:border-[#1c2f52] pb-4 text-sm text-slate-700 dark:text-slate-300">
              <p><strong>{t('profile.nameLabel')}</strong> {user?.name}</p>
              <p><strong>{t('profile.emailLabel')}</strong> {user?.email}</p>
              <p><strong>{t('profile.roleLabel')}</strong> {roleLabel}</p>
            </div>

            {isLoading ? (
              <Spinner />
            ) : isError ? (
              <LoadErrorAlert onRetry={() => void refetch()} />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label={t('profile.cityLabel')} value={city} onChange={(e) => setCity(e.target.value)} />
                <Input label={t('profile.stateLabel')} value={stateName} onChange={(e) => setStateName(e.target.value)} />
                <Input
                  label={t('profile.ageGroupLabel')}
                  placeholder={t('profile.agePlaceholder')}
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                />
                <Button type="submit" isLoading={updateMutation.isPending}>
                  {t('profile.saveBtn')}
                </Button>
              </form>
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}
