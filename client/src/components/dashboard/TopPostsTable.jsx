import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { formatNumber } from '@/utils/format';

export function TopPostsTable({ posts = [] }) {
  return (
    <div className="editorial-card overflow-hidden">
      <div className="border-b border-line px-5 py-4">
        <h3 className="text-base font-bold text-content">Top-performing posts</h3>
      </div>

      {posts.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-content-muted">
          Publish articles to see performance rankings here.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted/60 text-xs uppercase tracking-wider text-content-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Article</th>
                <th className="px-5 py-3 font-semibold">Views</th>
                <th className="px-5 py-3 font-semibold">Likes</th>
                <th className="px-5 py-3 font-semibold">Comments</th>
                <th className="px-5 py-3 font-semibold">Bookmarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-surface-muted/40 transition-colors">
                  <td className="px-5 py-3.5 max-w-xs">
                    <Link
                      to={ROUTES.BLOG_DETAIL(post.slug)}
                      className="block truncate font-semibold text-content hover:text-primary-600 dark:hover:text-primary-300"
                    >
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-content-secondary">
                    {formatNumber(post.viewsCount)}
                  </td>
                  <td className="px-5 py-3.5 text-content-secondary">
                    {formatNumber(post.likesCount)}
                  </td>
                  <td className="px-5 py-3.5 text-content-secondary">
                    {formatNumber(post.commentsCount)}
                  </td>
                  <td className="px-5 py-3.5 text-content-secondary">
                    {formatNumber(post.bookmarksCount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
