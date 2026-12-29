import { getAuthorById } from './authors';
import { getCategoryBySlug } from './categories';

const rawPosts = [
  {
    id: 'post-1',
    slug: 'designing-calm-editorial-interfaces',
    title: 'Designing Calm Editorial Interfaces That Readers Actually Finish',
    excerpt:
      'Why generous whitespace, disciplined typography, and subtle depth consistently outperform loud, cluttered content feeds.',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=675&fit=crop',
    authorId: 'author-3',
    categorySlug: 'design-systems',
    tags: ['UI/UX', 'Typography', 'Tailwind CSS'],
    publishedAt: '2026-12-20',
    readTime: '7 min read',
    readTimeMinutes: 7,
    likes: 842,
    commentsCount: 34,
    views: 18400,
    featured: true,
    trending: true,
    content: [
      {
        type: 'p',
        text: 'Most reading platforms compete for attention using visual noise: floating banners, competing badges, and dense card grids that exhaust the eye before the second paragraph. Editorial design takes the opposite bet—create calm, predictable rhythm and let the writing carry the room.',
      },
      {
        type: 'h2',
        text: 'Measure, Rhythm, and Restrained Contrast',
      },
      {
        type: 'p',
        text: 'Start with a comfortable reading width between 62 and 72 characters per line. Pairing a crisp geometric sans for UI chrome with a warm editorial serif for long-form prose instantly tells the reader where navigation ends and reading begins.',
      },
      {
        type: 'blockquote',
        text: 'Good typography is invisible until it is wrong. When a reader finishes a 2,000-word essay without adjusting their posture, the design system did its job.',
      },
      {
        type: 'h2',
        text: 'Subtle Glassmorphism Without Sacrificing Legibility',
      },
      {
        type: 'p',
        text: 'Translucent headers and modals feel modern when they reinforce spatial hierarchy. The trick is keeping background saturation low, borders hairline-thin, and foreground text contrast strictly above 4.5:1 across both light and dark modes.',
      },
      {
        type: 'ul',
        items: [
          'Reserve elevated shadows for interactive layers like modals, dropdowns, and sticky navbars.',
          'Use a strict 4px/8px spacing scale so related elements cluster naturally.',
          'Test dark mode separately—pure black with harsh white text creates unnecessary halation.',
        ],
      },
      {
        type: 'p',
        text: 'When these details work together, your platform feels less like a utility dashboard and more like a publication readers look forward to opening every morning.',
      },
    ],
  },
  {
    id: 'post-2',
    slug: 'scalable-react-folder-architecture',
    title: 'A Pragmatic Folder Architecture for Growing React Applications',
    excerpt:
      'How to separate layouts, routes, reusable components, services, and mock data so your codebase stays easy to navigate.',
    coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=675&fit=crop',
    authorId: 'author-1',
    categorySlug: 'engineering',
    tags: ['React', 'Architecture', 'JavaScript'],
    publishedAt: '2026-12-18',
    readTime: '9 min read',
    readTimeMinutes: 9,
    likes: 691,
    commentsCount: 28,
    views: 15200,
    featured: true,
    trending: true,
    content: [
      {
        type: 'p',
        text: 'Early-stage React projects rarely suffer from too little abstraction—they suffer from mixed responsibilities. When API calls, mock arrays, validation logic, and layout markup live inside the same component file, every refactor becomes risky.',
      },
      {
        type: 'h2',
        text: 'Separate Primitives From Domain Modules',
      },
      {
        type: 'p',
        text: 'Keep generic UI primitives (Button, Input, Modal, Badge) inside a common directory with zero knowledge of blog posts or user sessions. Domain components such as BlogCard or AuthorCard compose those primitives while remaining reusable across Home, Explore, and Bookmarks.',
      },
      {
        type: 'blockquote',
        text: 'The best architecture makes the right change obvious and the wrong change slightly inconvenient.',
      },
      {
        type: 'h2',
        text: 'Plan for the API Swap Early',
      },
      {
        type: 'p',
        text: 'Keeping sample data in dedicated modules mirrors the shape of future REST responses. When backend endpoints arrive in later phases, components only swap data hooks without rewriting JSX.',
      },
    ],
  },
  {
    id: 'post-3',
    slug: 'postgresql-indexing-patterns-for-blogs',
    title: 'PostgreSQL Indexing Patterns Every Content Platform Needs',
    excerpt:
      'From composite indexes on published feeds to fast slug lookups, a field guide to keeping Prisma queries snappy.',
    coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&h=675&fit=crop',
    authorId: 'author-2',
    categorySlug: 'engineering',
    tags: ['PostgreSQL', 'Prisma', 'Performance'],
    publishedAt: '2026-12-15',
    readTime: '6 min read',
    readTimeMinutes: 6,
    likes: 534,
    commentsCount: 19,
    views: 11900,
    featured: true,
    trending: false,
    content: [
      {
        type: 'p',
        text: 'Content platforms spend most of their time executing a handful of predictable read queries: newest published posts, posts filtered by category, and single-article lookups by unique slug. Indexing those access paths upfront prevents slow table scans as traffic grows.',
      },
      {
        type: 'h2',
        text: 'Composite Indexes Match Real Queries',
      },
      {
        type: 'p',
        text: 'A composite index on (status, publishedAt DESC) allows PostgreSQL to jump straight to published entries in display order without sorting the entire table in memory.',
      },
    ],
  },
  {
    id: 'post-4',
    slug: 'zero-flash-dark-mode-with-tailwind',
    title: 'Zero-Flash Dark Mode in Vite and Tailwind CSS',
    excerpt:
      'Eliminate the jarring light-to-dark flicker on page reload using a tiny inline script and semantic CSS custom properties.',
    coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&h=675&fit=crop',
    authorId: 'author-1',
    categorySlug: 'design-systems',
    tags: ['Tailwind CSS', 'React', 'UI/UX'],
    publishedAt: '2026-12-12',
    readTime: '5 min read',
    readTimeMinutes: 5,
    likes: 476,
    commentsCount: 15,
    views: 9800,
    featured: false,
    trending: true,
    content: [
      {
        type: 'p',
        text: 'If your theme state only runs inside a React useEffect hook, users who prefer dark mode will see a bright white frame before hydration finishes. Reading localStorage inside an inline head script applies the dark class before first paint.',
      },
    ],
  },
  {
    id: 'post-5',
    slug: 'practical-rest-api-envelopes',
    title: 'Designing Predictable REST API Error and Response Envelopes',
    excerpt:
      'Consistent JSON structures reduce frontend boilerplate and turn debugging failed requests into a 30-second job.',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&h=675&fit=crop',
    authorId: 'author-2',
    categorySlug: 'engineering',
    tags: ['Node.js', 'API Design', 'Architecture'],
    publishedAt: '2026-12-10',
    readTime: '8 min read',
    readTimeMinutes: 8,
    likes: 412,
    commentsCount: 12,
    views: 8700,
    featured: false,
    trending: true,
    content: [
      {
        type: 'p',
        text: 'Whether an endpoint returns a single post, a paginated feed, or a validation error, agreeing on a single envelope shape lets your Axios interceptors and UI states handle every response consistently.',
      },
    ],
  },
  {
    id: 'post-6',
    slug: 'shipping-thoughtful-developer-tools',
    title: 'What Great Developer Docs and Blogs Have in Common',
    excerpt:
      'Lead with the mental model, show working code early, and respect the reader’s time at every scroll depth.',
    coverImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1200&h=675&fit=crop',
    authorId: 'author-3',
    categorySlug: 'product-craft',
    tags: ['Architecture', 'Typography'],
    publishedAt: '2026-12-08',
    readTime: '4 min read',
    readTimeMinutes: 4,
    likes: 358,
    commentsCount: 9,
    views: 7400,
    featured: false,
    trending: false,
    content: [
      {
        type: 'p',
        text: 'Readers rarely arrive at technical writing from page one of a textbook. They arrive with a specific problem and a browser full of tabs. Structure your headings as answers, not teasers.',
      },
    ],
  },
  {
    id: 'post-7',
    slug: 'observability-basics-for-node-services',
    title: 'Observability Basics for Modern Node.js Services',
    excerpt:
      'Structured logs, request IDs, and simple latency histograms before you reach for heavy enterprise platforms.',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=675&fit=crop',
    authorId: 'author-4',
    categorySlug: 'cloud-devops',
    tags: ['Node.js', 'Performance', 'Testing'],
    publishedAt: '2026-12-05',
    readTime: '6 min read',
    readTimeMinutes: 6,
    likes: 289,
    commentsCount: 11,
    views: 6300,
    featured: false,
    trending: false,
    content: [
      {
        type: 'p',
        text: 'Start small with JSON-formatted logs, correlation IDs attached in Express middleware, and a clear health endpoint. Those three habits eliminate 80% of production blind spots.',
      },
    ],
  },
  {
    id: 'post-8',
    slug: 'building-ai-features-users-trust',
    title: 'Building AI Writing Assistants That Respect the Author’s Voice',
    excerpt:
      'Subtle suggestions, clear provenance, and one-click undo keep human editors firmly in control.',
    coverImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=675&fit=crop',
    authorId: 'author-4',
    categorySlug: 'ai-and-data',
    tags: ['UI/UX', 'JavaScript'],
    publishedAt: '2026-12-02',
    readTime: '7 min read',
    readTimeMinutes: 7,
    likes: 503,
    commentsCount: 22,
    views: 10500,
    featured: false,
    trending: false,
    content: [
      {
        type: 'p',
        text: 'Writers do not want a blank page replaced by generic prose. The highest-trust AI features act like a sharp copy editor: spotting passive voice, suggesting headlines, and summarizing drafts without overriding intent.',
      },
    ],
  },
];

export const posts = rawPosts.map((post) => ({
  ...post,
  author: getAuthorById(post.authorId),
  category: getCategoryBySlug(post.categorySlug),
}));

export const getPostBySlug = (slug) => posts.find((p) => p.slug === slug);

export const sampleComments = [
  {
    id: 'c-1',
    author: getAuthorById('author-2'),
    createdAt: '2026-12-21',
    content: 'The note on pairing a crisp sans for chrome with a serif for body copy resonated strongly. We made that switch last quarter and average reading time jumped immediately.',
    likes: 18,
  },
  {
    id: 'c-2',
    author: getAuthorById('author-1'),
    createdAt: '2026-12-22',
    content: 'Dark mode halation is so easy to overlook. Softening pure black to a deep indigo-charcoal made a huge difference for long-form essays.',
    likes: 11,
  },
];
