import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  SearchBar,
  Select,
} from '@/components/common';
import { adminService } from '@/services/adminService';
import { formatDate } from '@/utils/format';

export function ManageCommentsPage() {
  const [comments, setComments] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listComments({
        page,
        limit: 15,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status ? { status } : {}),
      });
      setComments(res.data?.comments || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load comments.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const t = setTimeout(loadComments, 200);
    return () => clearTimeout(t);
  }, [loadComments]);

  const act = async (id, action) => {
    try {
      await adminService.moderateComment(id, action);
      await loadComments();
    } catch (err) {
      setError(err.message || 'Moderation failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Comment Moderation ({meta.total})</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Hide, restore, or soft-delete comments while preserving reply threads.
        </p>
      </div>

      <div className="editorial-card p-4 grid gap-3 md:grid-cols-12">
        <div className="md:col-span-8">
          <SearchBar
            size="sm"
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search content or username..."
          />
        </div>
        <div className="md:col-span-4">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'VISIBLE', label: 'Visible' },
              { value: 'HIDDEN', label: 'Hidden' },
              { value: 'DELETED', label: 'Deleted' },
            ]}
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading comments..." />
      ) : comments.length === 0 ? (
        <EmptyState title="No comments found" description="Try adjusting your search or filter." />
      ) : (
        <div className="space-y-3">
          {comments.map((cm) => (
            <div
              key={cm.id}
              className="editorial-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-content">{cm.author?.name}</span>
                  <span className="text-xs text-content-muted">on “{cm.post?.title}”</span>
                  <Badge
                    tone={
                      cm.status === 'VISIBLE' ? 'success' : cm.status === 'HIDDEN' ? 'warning' : 'danger'
                    }
                  >
                    {cm.status}
                  </Badge>
                </div>
                <p className="text-sm text-content-secondary break-words">{cm.content}</p>
                <p className="text-xs text-content-muted">{formatDate(cm.createdAt)}</p>
              </div>

              <div className="flex gap-2 shrink-0">
                {cm.status === 'VISIBLE' && (
                  <Button variant="outline" size="sm" onClick={() => act(cm.id, 'HIDE')}>
                    Hide
                  </Button>
                )}
                {cm.status === 'HIDDEN' && (
                  <Button variant="secondary" size="sm" onClick={() => act(cm.id, 'RESTORE')}>
                    Restore
                  </Button>
                )}
                {cm.status !== 'DELETED' && (
                  <Button variant="danger" size="sm" onClick={() => act(cm.id, 'DELETE')}>
                    Delete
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
