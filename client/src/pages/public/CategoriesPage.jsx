import { useEffect, useState } from 'react';
import {
  Breadcrumb,
  EmptyState,
  ErrorMessage,
  LoadingSpinner,
  PageContainer,
  SearchBar,
} from '@/components/common';
import { CategoryCard } from '@/components/blog/CategoryCard';
import { postService } from '@/services/postService';
import { ROUTES } from '@/constants/routes';

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await postService.getCategories(search.trim());
        if (active) setCategories(res.data?.categories || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load categories.');
      } finally {
        if (active) setLoading(false);
      }
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);

  return (
    <PageContainer className="py-10 sm:py-12">
      <Breadcrumb items={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Categories' }]} />

      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold text-content sm:text-4xl">Categories</h1>
          <p className="mt-2 text-base text-content-secondary">
            Explore essays, tutorials, and field notes organized by topic.
          </p>
        </div>
        <div className="w-full md:w-72">
          <SearchBar
            size="sm"
            value={search}
            onChange={setSearch}
            placeholder="Search categories..."
          />
        </div>
      </div>

      {error && <ErrorMessage message={error} className="mt-6" />}

      <div className="mt-10">
        {loading ? (
          <LoadingSpinner label="Loading categories..." />
        ) : categories.length === 0 ? (
          <EmptyState
            title="No categories found"
            description="Try a different search term to browse BlogSphere topics."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
