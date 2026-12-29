import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, Mail, PenSquare, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorMessage,
  Input,
  PageContainer,
  SkeletonLoader,
} from '@/components/common';
import { BlogCard } from '@/components/blog/BlogCard';
import { AuthorCard } from '@/components/blog/AuthorCard';
import { CategoryCard } from '@/components/blog/CategoryCard';
import { postService } from '@/services/postService';
import { profileService } from '@/services/profileService';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/format';

export function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [featRes, trendRes, latestRes, catRes, authRes] = await Promise.all([
          postService.getFeaturedPosts(1),
          postService.getTrendingPosts(4),
          postService.listPublishedPosts({ page: 1, limit: 6, sort: 'latest' }),
          postService.getCategories(),
          profileService.getPopularAuthors(4),
        ]);
        if (!active) return;
        setFeatured(featRes.data?.posts || []);
        setTrending(trendRes.data?.posts || []);
        setLatest(latestRes.data?.posts || []);
        setCategories(catRes.data?.categories || []);
        setAuthors(authRes.data?.authors || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load blog feed.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const featuredPost = featured[0] || null;

  return (
    <div className="pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
        <PageContainer>
          <div className="mx-auto max-w-3xl text-center">
            <Badge tone="primary" className="mb-5 px-3.5 py-1">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Editorial stories for builders & thinkers
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-content sm:text-5xl lg:text-6xl leading-[1.08]">
              Ideas worth reading,{' '}
              <span className="gradient-text">crafted with clarity.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-content-secondary sm:text-lg">
              BlogSphere is a modern publishing space where engineers, designers, and writers
              share deep dives, essays, and practical craft—without the clutter.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to={ROUTES.EXPLORE}>
                <Button size="lg">
                  Explore articles
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to={ROUTES.DASHBOARD_CREATE}>
                <Button variant="outline" size="lg">
                  <PenSquare className="h-4 w-4" />
                  Start writing
                </Button>
              </Link>
            </div>
          </div>

          {error && <ErrorMessage message={error} className="mt-10" />}

          {/* Featured Story */}
          <div className="mt-14">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-content-muted">
                Featured Story
              </h2>
              <Link
                to={ROUTES.EXPLORE}
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-300"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {loading ? (
              <SkeletonLoader />
            ) : featuredPost ? (
              <BlogCard post={featuredPost} variant="featured" />
            ) : (
              <EmptyState
                icon={PenSquare}
                title="No published articles yet"
                description="Be the first to publish an essay on BlogSphere and see it featured here."
                action={
                  <Link to={ROUTES.DASHBOARD_CREATE}>
                    <Button>Write the first post</Button>
                  </Link>
                }
              />
            )}
          </div>
        </PageContainer>
      </section>

      {/* Trending Articles */}
      {trending.length > 0 && (
        <section className="py-10">
          <PageContainer>
            <div className="mb-6 flex items-center gap-2.5">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-950/70 dark:text-primary-300">
                <Flame className="h-4 w-4" />
              </div>
              <h2 className="text-2xl font-bold text-content">Trending now</h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trending.map((post, idx) => (
                <Link
                  key={post.id}
                  to={ROUTES.BLOG_DETAIL(post.slug)}
                  className="editorial-card group flex flex-col p-5"
                >
                  <span className="text-3xl font-extrabold text-primary-200 dark:text-primary-900">
                    0{idx + 1}
                  </span>
                  {post.categories?.[0] && (
                    <p className="mt-3 text-xs font-semibold text-primary-600 dark:text-primary-300">
                      {post.categories[0].name}
                    </p>
                  )}
                  <h3 className="mt-1.5 text-base font-bold leading-snug text-content group-hover:text-primary-600 dark:group-hover:text-primary-300 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <div className="mt-auto pt-4 flex items-center justify-between text-xs text-content-muted">
                    <span className="truncate">{post.author?.name}</span>
                    <span>{formatDate(post.publishedAt)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </PageContainer>
        </section>
      )}

      {/* Latest Posts */}
      <section className="py-12">
        <PageContainer>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-content sm:text-3xl">Latest articles</h2>
              <p className="mt-1 text-sm text-content-secondary">
                Recently published stories from the BlogSphere community.
              </p>
            </div>
            <Link to={ROUTES.EXPLORE}>
              <Button variant="secondary" size="sm">
                Browse archive
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <SkeletonLoader key={n} />
              ))}
            </div>
          ) : latest.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latest.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Fresh stories coming soon"
              description="Publish an article from your Writer Dashboard to populate the live feed."
            />
          )}
        </PageContainer>
      </section>

      {/* Popular Categories */}
      {categories.length > 0 && (
        <section className="py-12">
          <PageContainer>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-content sm:text-3xl">Explore categories</h2>
                <p className="mt-1 text-sm text-content-secondary">
                  Browse topics curated across engineering, design, and product craft.
                </p>
              </div>
              <Link to={ROUTES.CATEGORIES}>
                <Button variant="ghost" size="sm">
                  All categories
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </PageContainer>
        </section>
      )}

      {/* Popular Authors */}
      {authors.length > 0 && (
        <section className="py-12">
          <PageContainer>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-content sm:text-3xl">Popular authors</h2>
              <p className="mt-1 text-sm text-content-secondary">
                Meet the writers contributing to BlogSphere.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {authors.map((author) => (
                <AuthorCard key={author.id} author={author} />
              ))}
            </div>
          </PageContainer>
        </section>
      )}

      {/* Newsletter UI */}
      <section className="py-10">
        <PageContainer>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-secondary-700 to-primary-900 p-8 text-white shadow-elevated sm:p-12">
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <Mail className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Get the best essays in your inbox
              </h2>
              <p className="mt-2.5 text-sm text-indigo-100 sm:text-base">
                One curated digest every Sunday. No noise, unsubscribe anytime.
              </p>

              {subscribed ? (
                <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold backdrop-blur">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Thanks! Subscription recorded (preview UI).
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
                >
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="border-white/25 bg-white/10 text-white placeholder:text-indigo-200 focus:border-white focus:ring-white/30"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    className="bg-white text-primary-700 hover:bg-indigo-50 border-transparent shrink-0"
                  >
                    Subscribe
                  </Button>
                </form>
              )}
            </div>
          </div>
        </PageContainer>
      </section>
    </div>
  );
}
