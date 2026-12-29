import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { History, LayoutGrid, List, RefreshCw, X } from 'lucide-react';
import {
  Breadcrumb,
  Button,
  EmptyState,
  ErrorMessage,
  PageContainer,
  Pagination,
  SearchBar,
  Select,
  SkeletonLoader,
} from '@/components/common';
import { BlogCard } from '@/components/blog/BlogCard';
import { postService } from '@/services/postService';
import { ROUTES, SORT_OPTIONS } from '@/constants/routes';
import { cn } from '@/utils/format';

const PAGE_SIZE = 9;
const RECENT_SEARCH_KEY = 'blogsphere-recent-searches';

function readRecentSearches() {
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';
  const initialTag = searchParams.get('tag') || '';
  const initialSort = searchParams.get('sort') || 'latest';
  const initialPage = Math.max(Number(searchParams.get('page')) || 1, 1);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [tag, setTag] = useState(initialTag);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(initialPage);
  const [viewMode, setViewMode] = useState('grid'); // grid | list

  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1 });
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load categories & tags once
  useEffect(() => {
    let active = true;
    Promise.all([postService.getCategories(), postService.getTags()])
      .then(([catRes, tagRes]) => {
        if (!active) return;
        setCategories(catRes.data?.categories || []);
        setTags(tagRes.data?.tags || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Keep URL query params synced with active filters
  useEffect(() => {
    const next = new URLSearchParams();
    if (query.trim()) next.set('q', query.trim());
    if (category && category !== 'all') next.set('category', category);
    if (tag) next.set('tag', tag);
    if (sort !== 'latest') next.set('sort', sort);
    if (page > 1) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [query, category, tag, sort, page, setSearchParams]);

  // Fetch posts with debounce
  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qTrim = query.trim();
      const useDeepSearch = qTrim && category === 'all' && !tag && sort === 'latest';
      const res = useDeepSearch
        ? await postService.searchPosts({ q: qTrim, page, limit: PAGE_SIZE })
        : await postService.listPublishedPosts({
            page,
            limit: PAGE_SIZE,
            sort,
            ...(qTrim ? { search: qTrim } : {}),
            ...(category !== 'all' ? { category } : {}),
            ...(tag ? { tag } : {}),
          });

      setPosts(res.data?.posts || []);
      setMeta(res.data?.meta || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Unable to load articles.');
    } finally {
      setLoading(false);
    }
  }, [query, category, tag, sort, page]);

  useEffect(() => {
    const timer = setTimeout(loadPosts, 250);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  // Debounced search suggestions
  useEffect(() => {
    const qTrim = query.trim();
    if (qTrim.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await postService.getSearchSuggestions(qTrim, 5);
        if (active) setSuggestions(res.data?.suggestions || []);
      } catch {
        if (active) setSuggestions([]);
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const saveRecentSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const updated = [clean, ...recentSearches.filter((s) => s !== clean)].slice(0, 6);
    setRecentSearches(updated);
    try {
      localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCH_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setTag('');
    setSort('latest');
    setPage(1);
    setSuggestions([]);
  };

  return (
    <PageContainer className="py-10 sm:py-12">
      <Breadcrumb items={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Explore' }]} />

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-content sm:text-4xl">Explore articles</h1>
          <p className="mt-1.5 text-sm text-content-secondary">
            Discover published articles by topic, tag, keyword, or author.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-content-muted">
            {meta.total} {meta.total === 1 ? 'article' : 'articles'}
          </p>
          <div className="inline-flex rounded-lg border border-line bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={cn(
                'rounded-md p-1.5 transition-colors',
                viewMode === 'grid'
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-content-muted hover:text-content'
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={cn(
                'rounded-md p-1.5 transition-colors',
                viewMode === 'list'
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-content-muted hover:text-content'
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="editorial-card mt-8 p-4 sm:p-5 space-y-4">
        <div className="grid gap-4 md:grid-cols-12 md:items-start">
          <div className="relative md:col-span-8">
            <SearchBar
              value={query}
              onChange={(val) => {
                setQuery(val);
                setPage(1);
              }}
              onSubmit={(val) => saveRecentSearch(val)}
              placeholder="Search title, content, author, category, or tag..."
            />

            {suggestions.length > 0 && (
              <div className="mt-2 rounded-xl border border-line bg-surface p-2 shadow-card">
                <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-content-muted">
                  Suggestions
                </p>
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    to={ROUTES.BLOG_DETAIL(s.slug)}
                    onClick={() => saveRecentSearch(query)}
                    className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm hover:bg-surface-muted transition-colors"
                  >
                    <span className="truncate font-medium text-content">{s.title}</span>
                    <span className="shrink-0 text-xs text-content-muted">
                      {s.author?.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-4">
            <Select
              aria-label="Sort articles"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              options={SORT_OPTIONS}
            />
          </div>
        </div>

        {/* Recent search history */}
        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-content-muted">
              <History className="h-3.5 w-3.5" />
              Recent:
            </span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  setPage(1);
                }}
                className="rounded-full border border-line bg-surface-muted/60 px-2.5 py-0.5 text-content-secondary hover:border-primary-400 hover:text-content"
              >
                {term}
              </button>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="inline-flex items-center gap-0.5 text-content-muted hover:text-rose-600"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          </div>
        )}

        {/* Categories */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setPage(1);
              }}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                category === 'all'
                  ? 'gradient-btn'
                  : 'border border-line bg-surface-muted/60 text-content-secondary hover:border-primary-400 hover:text-content'
              )}
            >
              All topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setPage(1);
                }}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                  category === cat.slug
                    ? 'gradient-btn'
                    : 'border border-line bg-surface-muted/60 text-content-secondary hover:border-primary-400 hover:text-content'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
            <span className="mr-1 text-xs font-medium text-content-muted">Tags:</span>
            {tags.map((t) => {
              const active = tag === t.slug;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTag(active ? '' : t.slug);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors',
                    active
                      ? 'bg-primary-100 text-primary-700 border border-primary-300 dark:bg-primary-950/70 dark:text-primary-300'
                      : 'bg-surface-muted text-content-secondary hover:text-primary-600 dark:hover:text-primary-300'
                  )}
                >
                  #{t.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Error State with Retry */}
      {error && (
        <div className="mt-6 space-y-3">
          <ErrorMessage message={error} />
          <Button variant="outline" size="sm" onClick={loadPosts}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      )}

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <SkeletonLoader key={n} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            title="No matching articles"
            description="Try adjusting your search query, category, or tag filter."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset all filters
              </Button>
            }
          />
        ) : viewMode === 'list' ? (
          <div className="space-y-4">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} variant="list" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      <Pagination
        className="mt-10"
        currentPage={meta.page}
        totalPages={meta.totalPages}
        onPageChange={(next) => {
          setPage(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </PageContainer>
  );
}
