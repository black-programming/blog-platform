import { useCallback, useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  Pagination,
  SearchBar,
  Select,
} from '@/components/common';
import { MediaCard } from './MediaCard';
import { mediaService } from '@/services/mediaService';

const typeOptions = [
  { value: 'all', label: 'All types' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
  { value: 'gif', label: 'GIF' },
];

const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'largest', label: 'Largest size' },
  { value: 'name', label: 'Filename A–Z' },
];

export function MediaLibrary({ onSelect, selectedId = null }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await mediaService.listMedia({
        page,
        limit: 8,
        sort,
        type,
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setItems(res.data?.media || []);
      setMeta(res.data?.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load your media library.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, type, search]);

  useEffect(() => {
    const timer = setTimeout(loadMedia, 200);
    return () => clearTimeout(timer);
  }, [loadMedia]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await mediaService.deleteMedia(deleteTarget.id);
      await loadMedia();
    } catch (err) {
      setError(err.message || 'Failed to delete media.');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <SearchBar
            size="sm"
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by filename..."
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by image type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            options={typeOptions}
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Sort media"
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
        <LoadingSpinner label="Loading media..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No uploaded media yet"
          description="Images uploaded through the editor appear here so you can reuse or manage them."
          action={
            search || type !== 'all' ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setType('all');
                }}
              >
                Reset filters
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              onSelect={onSelect}
              onDelete={(target) => setDeleteTarget(target)}
            />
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
        title="Delete image?"
        message={`Delete "${deleteTarget?.filename || ''}" from your media library? Any post still referencing its URL may show a broken image.`}
        confirmLabel="Delete image"
        danger
      />
    </div>
  );
}
