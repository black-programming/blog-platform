import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErrorMessage } from '@/components/common';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { ProfileSkeleton } from '@/components/profile/ProfileSkeleton';
import { profileService } from '@/services/profileService';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function EditProfilePage() {
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await profileService.getMyProfile();
        if (active && res.data?.user) {
          setProfile(res.data.user);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load profile details.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (payload) => {
    const res = await profileService.updateMyProfile(payload);
    if (res.data?.user) {
      setProfile(res.data.user);
      updateUser(res.data.user);
    }
  };

  const handleUploadAvatar = async (file) => {
    setAvatarLoading(true);
    try {
      const res = await profileService.uploadAvatar(file);
      if (res.data?.user) {
        setProfile(res.data.user);
        updateUser(res.data.user);
      }
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarLoading(true);
    try {
      const res = await profileService.removeAvatar();
      if (res.data?.user) {
        setProfile(res.data.user);
        updateUser(res.data.user);
      }
    } catch (err) {
      setError(err.message || 'Unable to remove avatar.');
    } finally {
      setAvatarLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Edit Profile</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Keep your name, username, bio, and social links up to date.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}
      {loading ? (
        <ProfileSkeleton />
      ) : (
        <ProfileForm
          initialUser={profile}
          onSave={handleSave}
          onUploadAvatar={handleUploadAvatar}
          onRemoveAvatar={handleRemoveAvatar}
          avatarLoading={avatarLoading}
          onCancel={() => navigate(ROUTES.DASHBOARD_PROFILE)}
        />
      )}
    </div>
  );
}
