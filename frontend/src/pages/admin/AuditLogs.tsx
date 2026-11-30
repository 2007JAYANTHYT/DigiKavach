import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { ENDPOINTS } from '../../services/endpoints';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Progress';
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
  const { data: logs = [], isLoading } = useQuery<AuditLogItem[]>({
    queryKey: ['admin-audit-logs'],
    queryFn: async () => (await api.get(ENDPOINTS.ADMIN.AUDIT_LOGS)).data,
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#0f1f3d]">Administrative Audit Logs</h1>
        {isLoading ? (
          <Spinner />
        ) : logs.length === 0 ? (
          <Card>
            <CardBody className="text-sm text-slate-600">No administrative actions recorded yet.</CardBody>
          </Card>
        ) : (
          <Card>
            <CardBody className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Action</th>
                    <th className="px-6 py-3">Resource</th>
                    <th className="px-6 py-3">Details</th>
                    <th className="px-6 py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-6 py-3"><Badge variant="info">{log.action}</Badge></td>
                      <td className="px-6 py-3 font-medium">{log.resource_type}</td>
                      <td className="px-6 py-3 text-slate-600 font-mono text-xs">{log.details}</td>
                      <td className="px-6 py-3 text-slate-600">{formatDate(log.created_at)}</td>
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
