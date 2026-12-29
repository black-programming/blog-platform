import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, PenLine } from 'lucide-react';
import { Button, ErrorMessage } from '@/components/common';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileSkeleton } from '@/components/profile/ProfileSkeleton';
import { profileService } from '@/services/profileService';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function MyProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await profileService.getMyProfile();
        if (active && res.data?.user) {
          setProfile(res.data.user);
          updateUser(res.data.user);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your profile.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [updateUser]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-content">My Profile</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Review how your account and public author details appear.
          </p>
        </div>
        {profile && (
          <Link to={ROUTES.AUTHOR_PROFILE(profile.username)}>
            <Button variant="outline" size="sm">
              <ExternalLink className="h-4 w-4" />
              View public page
            </Button>
          </Link>
        )}
      </div>

      {error && <ErrorMessage message={error} />}
      {loading ? (
        <ProfileSkeleton />
      ) : (
        <ProfileHeader
          user={profile}
          showEmail
          action={
            <Link to={ROUTES.DASHBOARD_SETTINGS_PROFILE}>
              <Button size="sm">
                <PenLine className="h-4 w-4" />
                Edit profile
              </Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
