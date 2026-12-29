import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  KeyRound,
  LogOut,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { Badge, Button } from '@/components/common';
import { DangerZone } from '@/components/profile/DangerZone';
import { SettingsNavigation } from '@/components/profile/SettingsNavigation';
import { VerificationBadge } from '@/components/profile/VerificationBadge';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/format';

const tabs = [
  { id: 'profile', label: 'Profile', icon: UserIcon },
  { id: 'security', label: 'Security', icon: KeyRound },
  { id: 'account', label: 'Account', icon: Shield },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, danger: true },
];

export function ProfileSettingsPage() {
  const { user, logoutAll } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  const handleLogoutAll = async () => {
    setLoggingOutAll(true);
    try {
      await logoutAll();
      navigate(ROUTES.HOME);
    } finally {
      setLoggingOutAll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Settings</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Manage your profile, security sessions, and account preferences.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <SettingsNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        <div className="sm:col-span-9 space-y-6">
          {activeTab === 'profile' && (
            <div className="editorial-card p-6 space-y-4">
              <h3 className="text-lg font-bold text-content">Profile Settings</h3>
              <p className="text-sm text-content-secondary">
                Update your avatar, full name, username, bio, location, and social links.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to={ROUTES.DASHBOARD_SETTINGS_PROFILE}>
                  <Button>Edit profile & avatar</Button>
                </Link>
                <Link to={ROUTES.DASHBOARD_PROFILE}>
                  <Button variant="outline">View my profile</Button>
                </Link>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="editorial-card p-6 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-content">Change Password</h3>
                  <Badge tone="neutral">Coming soon</Badge>
                </div>
                <p className="text-sm text-content-secondary">
                  In-session password change UI placeholder. You can use Forgot Password from the
                  sign-in page to reset your password securely via email.
                </p>
              </div>

              <div className="editorial-card p-6 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-content">Active Sessions</h3>
                  <Badge tone="neutral">Placeholder</Badge>
                </div>
                <p className="text-sm text-content-secondary">
                  Sign out from every device and revoke all active refresh-token sessions stored in
                  PostgreSQL.
                </p>
                <div className="pt-3">
                  <Button
                    variant="secondary"
                    loading={loggingOutAll}
                    onClick={handleLogoutAll}
                  >
                    <LogOut className="h-4 w-4" />
                    Log out from all devices
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="editorial-card p-6 space-y-4">
              <h3 className="text-lg font-bold text-content">Account Information</h3>
              <dl className="divide-y divide-[var(--border-color)] text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-content-muted">Email address</dt>
                  <dd className="font-semibold text-content">{user?.email}</dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-content-muted">Email status</dt>
                  <dd>
                    <VerificationBadge isVerified={user?.isVerified} showUnverified />
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-content-muted">Role</dt>
                  <dd>
                    <Badge tone="primary">{user?.role}</Badge>
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <dt className="text-content-muted">Member since</dt>
                  <dd className="font-medium text-content">{formatDate(user?.createdAt)}</dd>
                </div>
              </dl>
            </div>
          )}

          {activeTab === 'danger' && <DangerZone />}
        </div>
      </div>
    </div>
  );
}
