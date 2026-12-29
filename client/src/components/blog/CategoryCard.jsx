import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Code2,
  Compass,
  Palette,
  Server,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';

const iconMap = {
  engineering: Code2,
  'design-systems': Palette,
  'ai-and-data': Sparkles,
  'product-craft': Compass,
  'cloud-devops': Server,
  'career-growth': TrendingUp,
};

export function CategoryCard({ category, compact = false }) {
  if (!category) return null;
  const Icon = iconMap[category.slug] || Code2;

  return (
    <Link
      to={ROUTES.CATEGORY_DETAIL(category.slug)}
      className="editorial-card group flex flex-col p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-600 text-white shadow-soft">
          <Icon className="h-5 w-5" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-content-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-600 dark:group-hover:text-primary-300" />
      </div>

      <h3 className="mt-4 text-base font-bold text-content group-hover:text-primary-600 dark:group-hover:text-primary-300 transition-colors">
        {category.name}
      </h3>

      {!compact && category.description && (
        <p className="mt-1.5 text-sm leading-relaxed text-content-secondary line-clamp-2">
          {category.description}
        </p>
      )}

      <p className="mt-4 text-xs font-semibold text-content-muted">
        {category.postsCount ?? 0} published {category.postsCount === 1 ? 'article' : 'articles'}
      </p>
    </Link>
  );
}
