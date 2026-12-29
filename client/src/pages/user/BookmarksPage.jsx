import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import {
  Button,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  SearchBar,
  Select,
} from '@/components/common';
import { SavedBlogCard } from '@/components/engagement/SavedBlogCard';
import { engagementService } from '@/services/engagementService';
import { ROUTES } from '@/constants/routes';

const sortOptions = [
  { value: 'newest', label: 'Recently saved' },
  { value: 'oldest', label: 'Oldest saved' },
];

export function BookmarksPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await engagementService.getMyBookmarks({
        page,
        limit: 9,
        sort,
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setItems(res.data?.bookmarks || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load your bookmarks.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, search]);

  useEffect(() => {
    const timer = setTimeout(loadBookmarks, 200);
    return () => clearTimeout(timer);
  }, [loadBookmarks]);

  const handleRemove = async (postId) => {
    try {
      await engagementService.unbookmarkPost(postId);
      await loadBookmarks();
    } catch (err) {
      setError(err.message || 'Failed to remove bookmark.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-content">Bookmarks</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Your personal reading list ({meta.total} saved).
          </p>
        </div>
      </div>

      <div className="editorial-card p-4 grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <SearchBar
            size="sm"
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search saved articles..."
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Sort bookmarks"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            options={sortOptions}
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading saved articles..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          description="Save articles you want to revisit later by clicking the bookmark button on any post."
          action={
            <Link to={ROUTES.EXPLORE}>
              <Button>Explore articles</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <SavedBlogCard key={item.bookmarkId} item={item} onRemove={handleRemove} />
          ))}
        </div>
      )}

      <Pagination
        currentPage={meta.page}
        totalPages={meta.totalPages}
        onPageChange={(next) => setPage(next)}
      />
    </div>
  );
}
