import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { formatNumber } from '@/utils/format';

export function UserStats({ stats = {}, username }) {
  const items = [
    { label: 'Published Posts', value: stats.publishedPosts ?? 0, to: null },
    {
      label: 'Followers',
      value: stats.followers ?? 0,
      to: username ? ROUTES.AUTHOR_FOLLOWERS(username) : null,
    },
    {
      label: 'Following',
      value: stats.following ?? 0,
      to: username ? ROUTES.AUTHOR_FOLLOWING(username) : null,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {items.map((item) => {
        const inner = (
          <>
            <p className="text-xl font-extrabold text-content sm:text-2xl">
              {formatNumber(item.value)}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-content-muted">
              {item.label}
            </p>
          </>
        );

        return item.to ? (
          <Link
            key={item.label}
            to={item.to}
            className="rounded-control border border-line bg-surface-muted/50 px-4 py-3 text-center transition-colors hover:border-primary-400 hover:bg-primary-50/40 dark:hover:bg-primary-950/30"
          >
            {inner}
          </Link>
        ) : (
          <div
            key={item.label}
            className="rounded-control border border-line bg-surface-muted/50 px-4 py-3 text-center"
          >
            {inner}
          </div>
        );
      })}
    </div>
  );
}
