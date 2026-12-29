export const ROUTES = {
  // Public
  HOME: '/',
  EXPLORE: '/explore',
  BLOG_DETAIL: (slug = ':slug') => `/blog/${slug}`,
  AUTHOR_PROFILE: (username = ':username') => `/author/${username}`,
  AUTHOR_FOLLOWERS: (username = ':username') => `/author/${username}/followers`,
  AUTHOR_FOLLOWING: (username = ':username') => `/author/${username}/following`,
  FOLLOWING: '/following',
  CATEGORY_DETAIL: (slug = ':slug') => `/category/${slug}`,
  CATEGORIES: '/categories',
  ABOUT: '/about',
  CONTACT: '/contact',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',

  // User Dashboard
  DASHBOARD: '/dashboard',
  DASHBOARD_PROFILE: '/dashboard/profile',
  DASHBOARD_POSTS: '/dashboard/posts',
  DASHBOARD_CREATE: '/dashboard/create-post',
  DASHBOARD_EDIT: (id = ':id') => `/dashboard/edit-post/${id}`,
  DASHBOARD_BOOKMARKS: '/dashboard/bookmarks',
  DASHBOARD_ANALYTICS: '/dashboard/analytics',
  DASHBOARD_FOLLOWERS: '/dashboard/followers',
  DASHBOARD_FOLLOWING: '/dashboard/following',
  DASHBOARD_NOTIFICATIONS: '/dashboard/notifications',
  DASHBOARD_SETTINGS: '/dashboard/settings',
  DASHBOARD_SETTINGS_PROFILE: '/dashboard/settings/profile',
  DASHBOARD_SETTINGS_NOTIFICATIONS: '/dashboard/settings/notifications',

  // Admin Dashboard
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_POSTS: '/admin/posts',
  ADMIN_COMMENTS: '/admin/comments',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_ANALYTICS: '/admin/analytics',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_ACTIVITY: '/admin/activity',
};

export const THEME_STORAGE_KEY = 'blogsphere-theme';

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'popular', label: 'Most popular' },
  { value: 'most-viewed', label: 'Most viewed' },
  { value: 'reading-time', label: 'Quickest reads' },
];
