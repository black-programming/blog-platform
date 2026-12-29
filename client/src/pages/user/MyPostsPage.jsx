import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  EyeOff,
  PenLine,
  PenSquare,
  Send,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  SearchBar,
  Select,
} from '@/components/common';
import { postService } from '@/services/postService';
import { ROUTES } from '@/constants/routes';
import { cn, formatDate } from '@/utils/format';

const sortOptions = [
  { value: 'latest', label: 'Recently updated' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'reading-time', label: 'Reading time' },
];

export function MyPostsPage() {
  const [posts, setPosts] = useState([]);
  const [counts, setCounts] = useState({ total: 0, drafts: 0, published: 0 });
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionBusyId, setActionBusyId] = useState('');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await postService.getMyPosts({
        page,
        limit: 10,
        sort,
        ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setPosts(res.data?.posts || []);
      setCounts(res.data?.counts || { total: 0, drafts: 0, published: 0 });
      setMeta(res.data?.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load your posts.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(loadPosts, 200);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  const handleTogglePublish = async (post) => {
    setActionBusyId(post.id);
    try {
      if (post.status === 'PUBLISHED') {
        await postService.unpublishPost(post.id);
      } else {
        await postService.publishPost(post.id);
      }
      await loadPosts();
    } catch (err) {
      setError(err.message || 'Failed to update post status.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionBusyId(deleteTarget.id);
    try {
      await postService.deletePost(deleteTarget.id);
      await loadPosts();
    } catch (err) {
      setError(err.message || 'Failed to delete post.');
    } finally {
      setActionBusyId('');
      setDeleteTarget(null);
    }
  };

  const tabs = [
    { id: 'ALL', label: `All (${counts.total})` },
    { id: 'PUBLISHED', label: `Published (${counts.published})` },
    { id: 'DRAFT', label: `Drafts (${counts.drafts})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-content">My Posts</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Manage drafts, published articles, and updates.
          </p>
        </div>
        <Link to={ROUTES.DASHBOARD_CREATE}>
          <Button>
            <PenSquare className="h-4 w-4" />
            New article
          </Button>
        </Link>
      </div>

      {/* Tabs & Filters */}
      <div className="editorial-card p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                statusFilter === tab.id
                  ? 'gradient-btn'
                  : 'border border-line bg-surface-muted/60 text-content-secondary hover:border-primary-400 hover:text-content'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-8">
            <SearchBar
              size="sm"
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search your posts..."
            />
          </div>
          <div className="md:col-span-4">
            <Select
              aria-label="Sort posts"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              options={sortOptions}
            />
          </div>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading your posts..." />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Start writing your first article and save it as a draft or publish it live."
          action={
            <Link to={ROUTES.DASHBOARD_CREATE}>
              <Button>
                <PenSquare className="h-4 w-4" />
                Write your first post
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div
              key={post.id}
              className="editorial-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
            >
              {post.coverImage ? (
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-24 w-full shrink-0 rounded-xl object-cover sm:h-20 sm:w-32 bg-surface-muted"
                />
              ) : (
                <div className="hidden h-20 w-32 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-xs font-medium text-content-muted sm:flex">
                  No cover
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={post.status === 'PUBLISHED' ? 'success' : 'warning'}>
                    {post.status}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-content-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readingTime} min read
                  </span>
                </div>
                <h3 className="truncate text-base font-bold text-content">{post.title}</h3>
                <p className="text-xs text-content-muted">
                  Created {formatDate(post.createdAt)} · Updated {formatDate(post.updatedAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {post.status === 'PUBLISHED' && (
                  <Link to={ROUTES.BLOG_DETAIL(post.slug)} title="View live post">
                    <Button variant="ghost" size="icon" aria-label="View live post">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
                <Link to={ROUTES.DASHBOARD_EDIT(post.id)} title="Edit post">
                  <Button variant="ghost" size="icon" aria-label="Edit post">
                    <PenLine className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  loading={actionBusyId === post.id}
                  onClick={() => handleTogglePublish(post)}
                >
                  {post.status === 'PUBLISHED' ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Unpublish
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Publish
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={actionBusyId === post.id}
                  onClick={() => setDeleteTarget(post)}
                  aria-label="Delete post"
                  className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        onPageChange={(next) => setPage(next)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete article?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title || ''}"? This cannot be undone.`}
        confirmLabel="Delete post"
        danger
      />
    </div>
  );
}
