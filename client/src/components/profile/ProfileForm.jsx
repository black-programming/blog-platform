import { useEffect, useState } from 'react';
import { CheckCircle2, Globe, MapPin, User } from 'lucide-react';
import { Button, ErrorMessage, Input, Textarea } from '@/components/common';
import { AvatarUpload } from './AvatarUpload';
import { UsernameInput } from './UsernameInput';

const BIO_MAX = 500;

export function ProfileForm({
  initialUser,
  onSave,
  onUploadAvatar,
  onRemoveAvatar,
  onCancel,
  avatarLoading = false,
}) {
  const [form, setForm] = useState({
    name: '',
    username: '',
    bio: '',
    website: '',
    location: '',
    socialLinks: { linkedin: '', github: '', twitter: '' },
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!initialUser) return;
    setForm({
      name: initialUser.name || '',
      username: initialUser.username || '',
      bio: initialUser.bio || '',
      website: initialUser.website || '',
      location: initialUser.location || '',
      socialLinks: {
        linkedin: initialUser.socialLinks?.linkedin || '',
        github: initialUser.socialLinks?.github || '',
        twitter: initialUser.socialLinks?.twitter || '',
      },
    });
  }, [initialUser]);

  const setSocial = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [key]: e.target.value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    setSuccessMessage('');

    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Full name must be at least 2 characters.';
    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(form.username.trim())) {
      nextErrors.username = '3–30 chars: letters, numbers, underscores, hyphens.';
    }
    if (form.bio.length > BIO_MAX) {
      nextErrors.bio = `Bio must not exceed ${BIO_MAX} characters.`;
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      await onSave?.({
        name: form.name.trim(),
        username: form.username.trim(),
        bio: form.bio.trim(),
        website: form.website.trim(),
        location: form.location.trim(),
        socialLinks: {
          linkedin: form.socialLinks.linkedin.trim(),
          github: form.socialLinks.github.trim(),
          twitter: form.socialLinks.twitter.trim(),
        },
      });
      setSuccessMessage('Profile updated successfully.');
    } catch (err) {
      const fieldErrors = {};
      if (Array.isArray(err.errors)) {
        err.errors.forEach((item) => {
          if (item.field) fieldErrors[item.field] = item.message;
        });
      }
      setErrors(fieldErrors);
      setFormError(err.message || 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="editorial-card p-6 sm:p-8 space-y-6">
        <AvatarUpload
          avatar={initialUser?.avatar}
          name={initialUser?.name}
          onUpload={onUploadAvatar}
          onRemove={onRemoveAvatar}
          loading={avatarLoading}
        />

        {successMessage && (
          <div className="flex items-center gap-2 rounded-control border border-emerald-200 bg-emerald-50/90 p-3.5 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMessage}
          </div>
        )}

        {formError && <ErrorMessage message={formError} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full name"
            leftIcon={User}
            value={form.name}
            error={errors.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <UsernameInput
            value={form.username}
            currentUsername={initialUser?.username}
            error={errors.username}
            onChange={(val) => setForm((p) => ({ ...p, username: val }))}
          />
        </div>

        <div className="space-y-1">
          <Textarea
            label="Bio"
            rows={4}
            maxLength={BIO_MAX}
            value={form.bio}
            error={errors.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            placeholder="Tell readers a little about what you write and build..."
          />
          <p className="text-right text-xs text-content-muted">
            {form.bio.length} / {BIO_MAX}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Website"
            leftIcon={Globe}
            placeholder="https://yoursite.com"
            value={form.website}
            error={errors.website}
            onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
          />
          <Input
            label="Location"
            leftIcon={MapPin}
            placeholder="City, Country"
            value={form.location}
            error={errors.location}
            onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
          />
        </div>

        <div className="border-t border-line pt-5">
          <h3 className="text-sm font-bold text-content mb-4">Social links</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="LinkedIn URL"
              placeholder="https://linkedin.com/in/..."
              value={form.socialLinks.linkedin}
              error={errors['socialLinks.linkedin']}
              onChange={setSocial('linkedin')}
            />
            <Input
              label="GitHub URL"
              placeholder="https://github.com/..."
              value={form.socialLinks.github}
              error={errors['socialLinks.github']}
              onChange={setSocial('github')}
            />
            <Input
              label="X / Twitter URL"
              placeholder="https://x.com/..."
              value={form.socialLinks.twitter}
              error={errors['socialLinks.twitter']}
              onChange={setSocial('twitter')}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </div>
      </div>
    </form>
  );
}
