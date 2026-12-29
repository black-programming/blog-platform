import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button, ErrorMessage, LoadingSpinner } from '@/components/common';
import { notificationService } from '@/services/notificationService';

const prefItems = [
  { key: 'likes', label: 'Like notifications', desc: 'When someone likes one of your posts.' },
  { key: 'comments', label: 'Comment notifications', desc: 'When someone comments on your post.' },
  { key: 'replies', label: 'Reply notifications', desc: 'When someone replies to your comment.' },
  { key: 'follows', label: 'New follower notifications', desc: 'When a reader starts following you.' },
  {
    key: 'emailEnabled',
    label: 'Email notifications (optional)',
    desc: 'Receive email summaries when SMTP delivery is configured.',
  },
];

export function NotificationPreferencesPage() {
  const [prefs, setPrefs] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    notificationService
      .getPreferences()
      .then((res) => {
        if (active) setPrefs(res.data?.preferences);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load preferences.');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const res = await notificationService.updatePreferences(prefs);
      setPrefs(res.data?.preferences || prefs);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  if (!prefs && !error) return <LoadingSpinner label="Loading preferences..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Notification Preferences</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Choose which activity generates in-app notifications.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}
      {saved && (
        <div className="flex items-center gap-2 rounded-control border border-emerald-200 bg-emerald-50/90 p-3.5 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Preferences saved.
        </div>
      )}

      {prefs && (
        <div className="editorial-card divide-y divide-[var(--border-color)]">
          {prefItems.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-4 p-5"
            >
              <div>
                <p className="text-sm font-bold text-content">{item.label}</p>
                <p className="text-xs text-content-secondary">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                onChange={(e) => {
                  setSaved(false);
                  setPrefs((prev) => ({ ...prev, [item.key]: e.target.checked }));
                }}
                className="h-5 w-5 rounded border-line-strong text-primary-600 focus:ring-primary-500"
              />
            </label>
          ))}
          <div className="flex justify-end p-5">
            <Button loading={saving} onClick={handleSave}>
              Save preferences
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
