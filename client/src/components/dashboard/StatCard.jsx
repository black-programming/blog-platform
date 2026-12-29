import { Badge } from '@/components/common';

export function StatCard({ stat }) {
  if (!stat) return null;

  const tone =
    stat.trend === 'up' ? 'success' : stat.trend === 'warning' ? 'warning' : 'neutral';

  return (
    <div className="editorial-card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-content-muted">
        {stat.label}
      </p>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-extrabold tracking-tight text-content sm:text-3xl">
          {stat.value}
        </p>
        <Badge tone={tone}>{stat.change}</Badge>
      </div>
    </div>
  );
}
