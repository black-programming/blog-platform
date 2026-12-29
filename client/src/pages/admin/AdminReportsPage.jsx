import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  Select,
} from '@/components/common';
import { adminService } from '@/services/adminService';
import { formatDate } from '@/utils/format';

export function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listReports({
        page,
        limit: 15,
        ...(status ? { status } : {}),
      });
      setReports(res.data?.reports || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load reports.');
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, nextStatus) => {
    try {
      await adminService.reviewReport(id, { status: nextStatus });
      await load();
    } catch (err) {
      setError(err.message || 'Failed to update report.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-content">Reports Queue ({meta.total})</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Review user-submitted reports for posts and comments.
          </p>
        </div>
        <div className="w-48">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'UNDER_REVIEW', label: 'Under review' },
              { value: 'RESOLVED', label: 'Resolved' },
              { value: 'DISMISSED', label: 'Dismissed' },
            ]}
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading reports..." />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No reports in queue"
          description="Submitted content reports will appear here for moderation review."
        />
      ) : (
        <div className="space-y-3">
          {reports.map((r) => (
            <div
              key={r.id}
              className="editorial-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="secondary">{r.targetType}</Badge>
                  <Badge tone="warning">{r.reason}</Badge>
                  <Badge
                    tone={
                      r.status === 'RESOLVED'
                        ? 'success'
                        : r.status === 'DISMISSED'
                          ? 'neutral'
                          : 'danger'
                    }
                  >
                    {r.status}
                  </Badge>
                </div>
                {r.description && <p className="text-sm text-content-secondary">{r.description}</p>}
                <p className="text-xs text-content-muted">
                  Reported by {r.reporter?.name || 'User'} · {formatDate(r.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {r.status === 'PENDING' && (
                  <Button variant="outline" size="sm" onClick={() => updateStatus(r.id, 'UNDER_REVIEW')}>
                    Review
                  </Button>
                )}
                {r.status !== 'RESOLVED' && (
                  <Button variant="secondary" size="sm" onClick={() => updateStatus(r.id, 'RESOLVED')}>
                    Resolve
                  </Button>
                )}
                {r.status !== 'DISMISSED' && (
                  <Button variant="ghost" size="sm" onClick={() => updateStatus(r.id, 'DISMISSED')}>
                    Dismiss
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination currentPage={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
    </div>
  );
}
