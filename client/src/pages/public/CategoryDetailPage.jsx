import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Breadcrumb,
  Button,
  EmptyState,
  ErrorMessage,
  PageContainer,
  Pagination,
  SkeletonLoader,
} from '@/components/common';
import { BlogCard } from '@/components/blog/BlogCard';
import { postService } from '@/services/postService';
import { ROUTES } from '@/constants/routes';

export function CategoryDetailPage() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const res = await postService.getCategoryBySlug(slug, { page, limit: 9 });
        if (!active) return;
        setCategory(res.data?.category || null);
        setPosts(res.data?.posts || []);
        setMeta(res.data?.meta || { page: 1, totalPages: 1 });
      } catch (err) {
        if (active) setError(err.message || 'Category not found.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, page]);

  return (
    <PageContainer className="py-10 sm:py-12">
      <Breadcrumb
        items={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Categories', to: ROUTES.CATEGORIES },
          { label: category?.name || slug },
        ]}
      />

      {error && !loading ? (
        <div className="mt-8 space-y-4">
          <ErrorMessage message={error} />
          <Link to={ROUTES.CATEGORIES}>
            <Button>Back to categories</Button>
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-4 max-w-2xl">
            <h1 className="text-3xl font-extrabold text-content sm:text-4xl">
              {category?.name || 'Loading...'}
            </h1>
            {category?.description && (
              <p className="mt-2 text-base text-content-secondary">{category.description}</p>
            )}
            {category && (
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-content-muted">
                {category.postsCount} published {category.postsCount === 1 ? 'article' : 'articles'}
              </p>
            )}
          </div>

          <div className="mt-10">
            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <SkeletonLoader key={n} />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <EmptyState
                title="No published articles in this category yet"
                description="Explore other topics or write the first article for this category."
                action={
                  <Link to={ROUTES.EXPLORE}>
                    <Button variant="outline">Explore all articles</Button>
                  </Link>
                }
              />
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
        </>
      )}
    </PageContainer>
  );
}
