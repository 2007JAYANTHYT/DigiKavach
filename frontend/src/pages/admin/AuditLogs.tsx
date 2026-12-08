import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Progress';
import { LoadErrorAlert } from '../../components/ui/LoadErrorAlert';
import { useLanguage } from '../../hooks/useLanguage';
import { formatDate } from '../../utils/helpers';

interface AuditLogItem {
  id: string;
  admin_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: string | null;
  created_at: string;
}

export function AuditLogs() {
  const { t } = useLanguage();
  const { data: logs = [], isLoading, isError, refetch } = useQuery<AuditLogItem[]>({
    queryKey: ['admin-audit-logs'],
    queryFn: async () => (await api.get(ENDPOINTS.ADMIN.AUDIT_LOGS)).data,
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d] dark:text-slate-100">{t('adminConsole.auditTitle')}</h1>
        {isLoading ? (
          <Spinner />
        ) : isError ? (
          <LoadErrorAlert onRetry={() => void refetch()} />
        ) : logs.length === 0 ? (
          <Card>
            <CardBody className="text-sm text-slate-600 dark:text-slate-300">{t('adminConsole.noAuditLogs')}</CardBody>
          </Card>
        ) : (
          <Card>
            <CardBody className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-[#1f3358] dark:bg-[#091326] dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3">{t('adminConsole.colAction')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colRole')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colDetails')}</th>
                    <th className="px-6 py-3">{t('adminConsole.colTime')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1c2f52]">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-6 py-3"><Badge variant="info">{log.action}</Badge></td>
                      <td className="px-6 py-3 font-medium text-slate-800 dark:text-slate-200">{log.resource_type}</td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-300 font-mono text-xs">{log.details}</td>
                      <td className="px-6 py-3 text-slate-600 dark:text-slate-300">{formatDate(log.created_at)}</td>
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
