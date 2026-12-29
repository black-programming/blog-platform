import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Star, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  SearchBar,
  Select,
} from '@/components/common';
import { adminService } from '@/services/adminService';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/format';

export function ManagePostsPage() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listPosts({
        page,
        limit: 12,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status ? { status } : {}),
      });
      setPosts(res.data?.posts || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load posts.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const t = setTimeout(loadPosts, 200);
    return () => clearTimeout(t);
  }, [loadPosts]);

  const act = async (id, action) => {
    try {
      await adminService.moderatePost(id, action);
      await loadPosts();
    } catch (err) {
      setError(err.message || 'Moderation failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Post Management ({meta.total})</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Moderate published and draft articles, manage featured picks, and audit actions.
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
            placeholder="Search by title or author..."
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
              { value: 'PUBLISHED', label: 'Published' },
              { value: 'DRAFT', label: 'Draft' },
            ]}
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading posts..." />
      ) : (
        <div className="editorial-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-muted/60 text-xs uppercase tracking-wider text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Article</th>
                  <th className="px-5 py-3 font-semibold">Author</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Views</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {posts.map((p) => (
                  <tr key={p.id} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="px-5 py-3.5 max-w-xs">
                      <div className="flex items-center gap-2">
                        {p.isFeatured && (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" />
                        )}
                        <span className="truncate font-semibold text-content">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-content-secondary">{p.author?.name}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={p.status === 'PUBLISHED' ? 'success' : 'warning'}>{p.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-content-secondary">{p.viewsCount}</td>
                    <td className="px-5 py-3.5 text-content-muted">{formatDate(p.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        {p.status === 'PUBLISHED' && (
                          <Link to={ROUTES.BLOG_DETAIL(p.slug)}>
                            <Button variant="ghost" size="icon" aria-label="View post">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </Link>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => act(p.id, p.isFeatured ? 'UNFEATURE' : 'FEATURE')}
                        >
                          {p.isFeatured ? 'Unfeature' : 'Feature'}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => act(p.id, p.status === 'PUBLISHED' ? 'UNPUBLISH' : 'PUBLISH')}
                        >
                          {p.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete post"
                          onClick={() => setDeleteTarget(p)}
                          className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await act(deleteTarget.id, 'DELETE');
          setDeleteTarget(null);
        }}
        title="Delete article?"
        message={`Permanently delete "${deleteTarget?.title || ''}"? This action is audit-logged.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
