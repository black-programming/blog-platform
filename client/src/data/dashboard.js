export const userDashboardStats = [
  { id: 'posts', label: 'Published Posts', value: '14', change: '+2 this month', trend: 'up' },
  { id: 'views', label: 'Total Views', value: '24.8k', change: '+18.4%', trend: 'up' },
  { id: 'likes', label: 'Total Likes', value: '1,942', change: '+12.1%', trend: 'up' },
  { id: 'bookmarks', label: 'Bookmarks Saved', value: '37', change: '4 unread', trend: 'neutral' },
];

export const adminDashboardStats = [
  { id: 'users', label: 'Registered Users', value: '4,280', change: '+146 this week', trend: 'up' },
  { id: 'posts', label: 'Published Articles', value: '1,164', change: '+38 this week', trend: 'up' },
  { id: 'comments', label: 'Active Comments', value: '8,920', change: '12 flagged', trend: 'warning' },
  { id: 'categories', label: 'Categories', value: '6', change: 'All active', trend: 'neutral' },
];

export const userDraftPosts = [
  {
    id: 'u-1',
    title: 'Designing Calm Editorial Interfaces That Readers Actually Finish',
    status: 'Published',
    category: 'Design Systems',
    views: '18.4k',
    likes: 842,
    updatedAt: 'Dec 20, 2026',
  },
  {
    id: 'u-2',
    title: 'Building Reusable Form Validation Patterns in React',
    status: 'Draft',
    category: 'Engineering',
    views: '—',
    likes: 0,
    updatedAt: 'Dec 27, 2026',
  },
  {
    id: 'u-3',
    title: 'A Checklist for Accessible Color Tokens in Dark Mode',
    status: 'Published',
    category: 'Design Systems',
    views: '4.1k',
    likes: 215,
    updatedAt: 'Dec 11, 2026',
  },
];

export const adminUsersList = [
  { id: 'usr-1', name: 'Elena Rostova', email: 'elena@blogsphere.dev', role: 'USER', status: 'Active', posts: 38, joined: 'Jan 2026' },
  { id: 'usr-2', name: 'Marcus Chen', email: 'marcus@blogsphere.dev', role: 'USER', status: 'Active', posts: 29, joined: 'Feb 2026' },
  { id: 'usr-3', name: 'Priya Nair', email: 'priya@blogsphere.dev', role: 'ADMIN', status: 'Active', posts: 44, joined: 'Nov 2025' },
  { id: 'usr-4', name: 'David Okafor', email: 'david@blogsphere.dev', role: 'USER', status: 'Suspended', posts: 22, joined: 'Apr 2026' },
];

export const adminCommentsList = [
  {
    id: 'cm-1',
    author: 'Marcus Chen',
    postTitle: 'Designing Calm Editorial Interfaces',
    excerpt: 'Great breakdown of reading measure and dark mode contrast.',
    status: 'Approved',
    createdAt: 'Dec 21, 2026',
  },
  {
    id: 'cm-2',
    author: 'Anonymous Reader',
    postTitle: 'PostgreSQL Indexing Patterns',
    excerpt: 'Check out my unrelated link for free cloud credits...',
    status: 'Flagged',
    createdAt: 'Dec 26, 2026',
  },
  {
    id: 'cm-3',
    author: 'Elena Rostova',
    postTitle: 'Zero-Flash Dark Mode in Vite',
    excerpt: 'Adding the inline script before React mounts completely solved it for us.',
    status: 'Approved',
    createdAt: 'Dec 24, 2026',
  },
];
