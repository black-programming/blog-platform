import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clock, Eye, Flag, Share2 } from 'lucide-react';
import {
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  EmptyState,
  LoadingSpinner,
  PageContainer,
} from '@/components/common';
import { BlogCard } from '@/components/blog/BlogCard';
import { CommentSection } from '@/components/comments/CommentSection';
import { EngagementBar } from '@/components/engagement/EngagementBar';
import { ReportDialog } from '@/components/admin/ReportDialog';
import { useAuth } from '@/hooks/useAuth';
import { postService } from '@/services/postService';
import { sanitizeHtmlForDisplay } from '@/utils/postUtils';
import { ROUTES } from '@/constants/routes';
import { formatDate, formatNumber } from '@/utils/format';

export function BlogDetailPage() {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [viewsCount, setViewsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const res = await postService.getPostBySlug(slug);
        const loaded = res.data?.post;
        if (!active || !loaded) return;

        setPost(loaded);
        setViewsCount(loaded.viewsCount ?? 0);

        if (loaded.status === 'PUBLISHED') {
          postService
            .recordPostView(slug)
            .then((vRes) => {
              if (active && typeof vRes.data?.viewsCount === 'number') {
                setViewsCount(vRes.data.viewsCount);
              }
            })
            .catch(() => {});

          const primaryCat = loaded.categories?.[0]?.slug;
          const relRes = await postService.listPublishedPosts({
            page: 1,
            limit: 4,
            ...(primaryCat ? { category: primaryCat } : {}),
          });
          if (active) {
            setRelated((relRes.data?.posts || []).filter((p) => p.id !== loaded.id).slice(0, 3));
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Article not found.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <PageContainer className="py-16">
        <LoadingSpinner label="Loading article..." />
      </PageContainer>
    );
  }

  if (error || !post) {
    return (
      <PageContainer className="py-16">
        <EmptyState
          title="Article not found"
          description={error || 'This article may have been moved, unpublished, or removed.'}
          action={
            <Link to={ROUTES.EXPLORE}>
              <Button>Browse all articles</Button>
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const primaryCategory = post.categories?.[0] || null;
  const safeHtml = sanitizeHtmlForDisplay(post.content);

  return (
    <article className="py-10 sm:py-12">
      <PageContainer size="reading">
        <Breadcrumb
          items={[
            { label: 'Home', to: ROUTES.HOME },
            { label: 'Explore', to: ROUTES.EXPLORE },
            ...(primaryCategory
              ? [{ label: primaryCategory.name, to: ROUTES.CATEGORY_DETAIL(primaryCategory.slug) }]
              : []),
            { label: post.title },
          ]}
        />

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-3">
            {post.status === 'DRAFT' && <Badge tone="warning">Draft Preview</Badge>}
            {post.categories?.map((cat) => (
              <Link key={cat.id} to={ROUTES.CATEGORY_DETAIL(cat.slug)}>
                <Badge tone="primary">{cat.name}</Badge>
              </Link>
            ))}
            <span className="inline-flex items-center gap-1 text-xs font-medium text-content-muted">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTime || 1} min read
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-content-muted">
              <Eye className="h-3.5 w-3.5" />
              {formatNumber(viewsCount)} views
            </span>
            {post.publishedAt && (
              <span className="text-xs text-content-muted">
                Published {formatDate(post.publishedAt)}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-content sm:text-4xl lg:text-5xl leading-[1.12]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-content-secondary">{post.excerpt}</p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
            <Link
              to={post.author?.username ? ROUTES.AUTHOR_PROFILE(post.author.username) : ROUTES.EXPLORE}
              className="flex items-center gap-3"
            >
              <Avatar src={post.author?.avatar} name={post.author?.name} size="md" />
              <div>
                <p className="text-sm font-bold text-content">{post.author?.name}</p>
                <p className="text-xs text-content-muted">@{post.author?.username}</p>
              </div>
            </Link>

            {post.status === 'PUBLISHED' ? (
              <div className="flex items-center gap-2">
                <EngagementBar
                  postId={post.id}
                  initialLikes={post.counts?.likes ?? 0}
                  commentsCount={post.counts?.comments ?? 0}
                />
                {isAuthenticated && user?.id !== post.author?.id && (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Report article"
                    title="Report article"
                    onClick={() => setReportOpen(true)}
                  >
                    <Flag className="h-4 w-4 text-content-muted" />
                  </Button>
                )}
              </div>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                aria-label="Share article"
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
              >
                <Share2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </header>
      </PageContainer>

      {post.coverImage && (
        <PageContainer size="narrow" className="mt-8">
          <div className="overflow-hidden rounded-2xl border border-line shadow-card">
            <img
              src={post.coverImage}
              alt={post.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        </PageContainer>
      )}

      <PageContainer size="reading" className="mt-10">
        <div
          className="article-prose"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        {post.tags?.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line pt-6">
            <span className="text-xs font-semibold uppercase tracking-wide text-content-muted mr-1">
              Tags:
            </span>
            {post.tags.map((tag) => (
              <Link key={tag.id} to={`${ROUTES.EXPLORE}?tag=${encodeURIComponent(tag.slug)}`}>
                <Badge tone="neutral">#{tag.name}</Badge>
              </Link>
            ))}
          </div>
        )}

        {post.status === 'PUBLISHED' && <CommentSection postId={post.id} />}
      </PageContainer>

      {isAuthenticated && user?.id !== post.author?.id && (
        <ReportDialog
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="POST"
          targetId={post.id}
        />
      )}

      {related.length > 0 && (
        <PageContainer className="mt-16 border-t border-line pt-12">
          <h2 className="text-2xl font-bold text-content">Related articles</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <BlogCard key={item.id} post={item} />
            ))}
          </div>
        </PageContainer>
      )}
    </article>
  );
}
