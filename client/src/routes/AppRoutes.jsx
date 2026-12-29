import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LoadingSpinner } from '@/components/common';
import {
  Activity,
  BarChart3,
  Bell,
  Bookmark,
  FileText,
  Flag,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  PenSquare,
  Settings,
  Shield,
  UserCheck,
  UserCircle,
  Users,
} from 'lucide-react';

import { MainLayout } from '@/layouts/MainLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { GuestRoute } from '@/routes/GuestRoute';
import { AdminRoute } from '@/routes/AdminRoute';
import { ROUTES } from '@/constants/routes';

// Public Pages
import { HomePage } from '@/pages/public/HomePage';
import { ExplorePage } from '@/pages/public/ExplorePage';
import { BlogDetailPage } from '@/pages/public/BlogDetailPage';
import { CategoriesPage } from '@/pages/public/CategoriesPage';
import { CategoryDetailPage } from '@/pages/public/CategoryDetailPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { AuthorProfilePage } from '@/pages/public/AuthorProfilePage';
import { AuthorConnectionsPage } from '@/pages/public/AuthorConnectionsPage';
import { FollowingPage } from '@/pages/user/FollowingPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

// Auth Pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';

// User Dashboard Pages
import { UserDashboardPage } from '@/pages/user/UserDashboardPage';
import { MyPostsPage } from '@/pages/user/MyPostsPage';
const CreatePostPage = lazy(() =>
  import('@/pages/user/CreatePostPage').then((m) => ({ default: m.CreatePostPage }))
);
const EditPostPage = lazy(() =>
  import('@/pages/user/EditPostPage').then((m) => ({ default: m.EditPostPage }))
);
import { BookmarksPage } from '@/pages/user/BookmarksPage';
const AnalyticsPage = lazy(() =>
  import('@/pages/user/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
import { DashboardConnectionsPage } from '@/pages/user/DashboardConnectionsPage';
import { NotificationsPage } from '@/pages/user/NotificationsPage';
import { NotificationPreferencesPage } from '@/pages/user/NotificationPreferencesPage';
import { ProfileSettingsPage } from '@/pages/user/ProfileSettingsPage';
import { MyProfilePage } from '@/pages/user/MyProfilePage';
import { EditProfilePage } from '@/pages/user/EditProfilePage';

// Admin Dashboard Pages (code-split so public visitors never download admin bundle)
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const ManageUsersPage = lazy(() =>
  import('@/pages/admin/ManageUsersPage').then((m) => ({ default: m.ManageUsersPage }))
);
const ManagePostsPage = lazy(() =>
  import('@/pages/admin/ManagePostsPage').then((m) => ({ default: m.ManagePostsPage }))
);
const ManageCommentsPage = lazy(() =>
  import('@/pages/admin/ManageCommentsPage').then((m) => ({ default: m.ManageCommentsPage }))
);
const ManageCategoriesPage = lazy(() =>
  import('@/pages/admin/ManageCategoriesPage').then((m) => ({ default: m.ManageCategoriesPage }))
);
const AdminReportsPage = lazy(() =>
  import('@/pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('@/pages/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminActivityPage = lazy(() =>
  import('@/pages/admin/AdminActivityPage').then((m) => ({ default: m.AdminActivityPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const userSidebarItems = [
  { label: 'Overview', to: ROUTES.DASHBOARD, icon: LayoutDashboard, end: true },
  { label: 'My Posts', to: ROUTES.DASHBOARD_POSTS, icon: FileText },
  { label: 'Create Post', to: ROUTES.DASHBOARD_CREATE, icon: PenSquare },
  { label: 'Bookmarks', to: ROUTES.DASHBOARD_BOOKMARKS, icon: Bookmark },
  { label: 'Analytics', to: ROUTES.DASHBOARD_ANALYTICS, icon: BarChart3 },
  { label: 'Followers', to: ROUTES.DASHBOARD_FOLLOWERS, icon: Users },
  { label: 'Following', to: ROUTES.DASHBOARD_FOLLOWING, icon: UserCheck },
  { label: 'Notifications', to: ROUTES.DASHBOARD_NOTIFICATIONS, icon: Bell },
  { label: 'Profile', to: ROUTES.DASHBOARD_PROFILE, icon: UserCircle },
  { label: 'Settings', to: ROUTES.DASHBOARD_SETTINGS, icon: Settings },
];

const adminSidebarItems = [
  { label: 'Overview', to: ROUTES.ADMIN, icon: Shield, end: true },
  { label: 'Users', to: ROUTES.ADMIN_USERS, icon: Users },
  { label: 'Posts', to: ROUTES.ADMIN_POSTS, icon: FileText },
  { label: 'Comments', to: ROUTES.ADMIN_COMMENTS, icon: MessageSquare },
  { label: 'Categories', to: ROUTES.ADMIN_CATEGORIES, icon: FolderKanban },
  { label: 'Reports', to: ROUTES.ADMIN_REPORTS, icon: Flag },
  { label: 'Analytics', to: ROUTES.ADMIN_ANALYTICS, icon: BarChart3 },
  { label: 'Activity', to: ROUTES.ADMIN_ACTIVITY, icon: Activity },
  { label: 'Settings', to: ROUTES.ADMIN_SETTINGS, icon: Settings },
];

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<MainLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.EXPLORE} element={<ExplorePage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path={ROUTES.CATEGORIES} element={<CategoriesPage />} />
          <Route path="/category/:slug" element={<CategoryDetailPage />} />
          <Route path={ROUTES.ABOUT} element={<AboutPage />} />
          <Route path={ROUTES.CONTACT} element={<ContactPage />} />
          <Route path="/author/:username" element={<AuthorProfilePage />} />
          <Route path="/author/:username/followers" element={<AuthorConnectionsPage mode="followers" />} />
          <Route path="/author/:username/following" element={<AuthorConnectionsPage mode="following" />} />
          <Route
            path={ROUTES.FOLLOWING}
            element={
              <ProtectedRoute>
                <FollowingPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route
            path={ROUTES.LOGIN}
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path={ROUTES.REGISTER}
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
          <Route
            path={ROUTES.FORGOT_PASSWORD}
            element={
              <GuestRoute>
                <ForgotPasswordPage />
              </GuestRoute>
            }
          />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
          <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmailPage />} />
        </Route>

        {/* User Dashboard Routes (Placeholder Guard) */}
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <DashboardLayout
                title="Writer Dashboard"
                roleBadge="USER"
                sidebarItems={userSidebarItems}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<UserDashboardPage />} />
          <Route path="profile" element={<MyProfilePage />} />
          <Route path="posts" element={<MyPostsPage />} />
          <Route
            path="create-post"
            element={
              <Suspense fallback={<LoadingSpinner label="Loading editor..." />}>
                <CreatePostPage />
              </Suspense>
            }
          />
          <Route
            path="edit-post/:id"
            element={
              <Suspense fallback={<LoadingSpinner label="Loading editor..." />}>
                <EditPostPage />
              </Suspense>
            }
          />
          <Route path="bookmarks" element={<BookmarksPage />} />
          <Route
            path="analytics"
            element={
              <Suspense fallback={<LoadingSpinner label="Loading analytics..." />}>
                <AnalyticsPage />
              </Suspense>
            }
          />
          <Route path="followers" element={<DashboardConnectionsPage mode="followers" />} />
          <Route path="following" element={<DashboardConnectionsPage mode="following" />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<ProfileSettingsPage />} />
          <Route path="settings/profile" element={<EditProfilePage />} />
          <Route path="settings/notifications" element={<NotificationPreferencesPage />} />
        </Route>

        {/* Admin Dashboard Routes */}
        <Route
          path={ROUTES.ADMIN}
          element={
            <AdminRoute>
              <AdminLayout sidebarItems={adminSidebarItems} />
            </AdminRoute>
          }
        >
          <Route index element={<Suspense fallback={<LoadingSpinner label="Loading admin console..." />}><AdminDashboardPage /></Suspense>} />
          <Route path="users" element={<Suspense fallback={<LoadingSpinner label="Loading users..." />}><ManageUsersPage /></Suspense>} />
          <Route path="posts" element={<Suspense fallback={<LoadingSpinner label="Loading posts..." />}><ManagePostsPage /></Suspense>} />
          <Route path="comments" element={<Suspense fallback={<LoadingSpinner label="Loading comments..." />}><ManageCommentsPage /></Suspense>} />
          <Route path="categories" element={<Suspense fallback={<LoadingSpinner label="Loading categories..." />}><ManageCategoriesPage /></Suspense>} />
          <Route path="reports" element={<Suspense fallback={<LoadingSpinner label="Loading reports..." />}><AdminReportsPage /></Suspense>} />
          <Route path="analytics" element={<Suspense fallback={<LoadingSpinner label="Loading analytics..." />}><AdminAnalyticsPage /></Suspense>} />
          <Route path="activity" element={<Suspense fallback={<LoadingSpinner label="Loading activity log..." />}><AdminActivityPage /></Suspense>} />
          <Route path="settings" element={<Suspense fallback={<LoadingSpinner label="Loading settings..." />}><AdminSettingsPage /></Suspense>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
