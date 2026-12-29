import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
} from '@/components/common';
import { adminService } from '@/services/adminService';

export function AdminActivityPage() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listActivity({ page, limit: 20 });
      setLogs(res.data?.logs || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Admin Audit Logs ({meta.total})</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Append-only history of sensitive administrative and moderation actions.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading audit logs..." />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit events yet"
          description="Administrative actions will be recorded here automatically."
        />
      ) : (
        <div className="editorial-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted/60 text-xs uppercase tracking-wider text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-5 py-3 font-semibold">Description</th>
                  <th className="px-5 py-3 font-semibold">Admin</th>
                  <th className="px-5 py-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-surface-muted/40">
                    <td className="px-5 py-3.5">
                      <Badge tone="neutral">{log.action}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-content">{log.description}</td>
                    <td className="px-5 py-3.5 text-content-secondary">
                      {log.admin?.name || 'Admin'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-content-muted">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
    </div>
  );
}
