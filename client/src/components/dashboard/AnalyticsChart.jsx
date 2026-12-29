import { BarChart3 } from 'lucide-react';
import { DashboardEmptyState } from './DashboardEmptyState';

/**
 * Lightweight accessible bar chart built with pure Tailwind & flex layout.
 * Zero extra dependencies; crisp in both light and dark modes.
 */
export function AnalyticsChart({
  title,
  subtitle,
  data = [],
  dataKey = 'likes',
  barClassName = 'bg-primary-600 dark:bg-primary-400',
}) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d[dataKey]) || 0));
  const total = data.reduce((sum, d) => sum + (Number(d[dataKey]) || 0), 0);

  return (
    <div className="editorial-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-5">
        <div>
          <h3 className="text-base font-bold text-content">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-content-muted">{subtitle}</p>}
        </div>
        <span className="text-sm font-extrabold text-content">{total} total</span>
      </div>

      {data.length === 0 || total === 0 ? (
        <DashboardEmptyState
          icon={BarChart3}
          title="No data in this period"
          description="Engagement points will appear here once readers interact with your published posts."
        />
      ) : (
        <div className="space-y-2">
          <div
            className="flex h-44 items-end gap-1 sm:gap-1.5"
            role="img"
            aria-label={`${title} bar chart showing ${total} total`}
          >
            {data.map((point) => {
              const value = Number(point[dataKey]) || 0;
              const pct = value > 0 ? Math.max(6, Math.round((value / maxVal) * 100)) : 2;
              return (
                <div
                  key={point.date}
                  className="group relative flex flex-1 flex-col items-center justify-end h-full"
                  title={`${point.date}: ${value}`}
                >
                  <div
                    className={`w-full rounded-t-md transition-all duration-200 ${
                      value > 0 ? `${barClassName} group-hover:opacity-80` : 'bg-surface-muted'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[11px] text-content-muted pt-1 border-t border-line">
            <span>{data[0]?.date}</span>
            <span>{data[data.length - 1]?.date}</span>
          </div>
        </div>
      )}
    </div>
  );
}
