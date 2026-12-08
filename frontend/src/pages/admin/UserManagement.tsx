import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { useLanguage } from '../../hooks/useLanguage';
import { formatDate } from '../../utils/helpers';

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export function UserManagement() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const { data: users = [], isLoading, isError, refetch } = useQuery<AdminUser[]>({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get(ENDPOINTS.ADMIN.USERS)).data,
  });

  const toggleActive = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) =>
      (await api.patch(`${ENDPOINTS.ADMIN.USERS}/${id}`, { is_active })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('adminConsole.userMgmtTitle')}</h1>
        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : (
          <Card>
            <CardBody className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-[#1f3358] dark:bg-[#091326] dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3">{t('adminConsole.colName')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colEmail')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colRole')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colStatus')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colJoined')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1c2f52]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-6 py-3 font-medium text-[#0f1f3d] dark:text-slate-100">{u.full_name}</td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                      <td className="px-6 py-3"><Badge variant="info">{u.role}</Badge></td>
                      <td className="px-6 py-3">
                        <Badge variant={u.is_active ? 'success' : 'danger'}>
                          {u.is_active ? t('adminConsole.active') : t('adminConsole.disabled')}
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-300">{formatDate(u.created_at)}</td>
                      <td className="px-6 py-3">
                        {u.role !== 'admin' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleActive.mutate({ id: u.id, is_active: !u.is_active })}
                          >
                            {u.is_active ? t('adminConsole.disable') : t('adminConsole.enable')}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardBody>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
