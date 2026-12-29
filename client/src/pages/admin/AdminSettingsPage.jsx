import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  Button,
  ErrorMessage,
  Input,
  LoadingSpinner,
  Select,
  Textarea,
} from '@/components/common';
import { adminService } from '@/services/adminService';

export function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    adminService
      .getSettings()
      .then((res) => {
        if (active) setSettings(res.data?.settings || null);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load platform settings.');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const res = await adminService.updateSettings({
        platformName: settings.platformName,
        platformDescription: settings.platformDescription,
        allowRegistration: settings.allowRegistration,
        requirePostReview: settings.requirePostReview,
        defaultPostStatus: settings.defaultPostStatus,
        maintenanceMode: settings.maintenanceMode,
        commentsEnabled: settings.commentsEnabled,
      });
      setSettings(res.data?.settings || settings);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (!settings && !error) return <LoadingSpinner label="Loading platform settings..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-content">Platform Settings</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Database-backed configuration. Environment secrets are never exposed or edited here.
        </p>
      </div>

      {error && <ErrorMessage message={error} />}
      {saved && (
        <div className="flex items-center gap-2 rounded-control border border-emerald-200 bg-emerald-50/90 p-3.5 text-sm font-medium text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Platform settings saved and audit-logged.
        </div>
      )}

      {settings && (
        <form onSubmit={handleSave} className="editorial-card p-6 sm:p-8 space-y-5">
          <Input
            label="Platform name"
            value={settings.platformName}
            onChange={(e) => setSettings((p) => ({ ...p, platformName: e.target.value }))}
          />
          <Textarea
            label="Platform description"
            rows={3}
            value={settings.platformDescription}
            onChange={(e) => setSettings((p) => ({ ...p, platformDescription: e.target.value }))}
          />
          <Select
            label="Default post status"
            value={settings.defaultPostStatus}
            onChange={(e) => setSettings((p) => ({ ...p, defaultPostStatus: e.target.value }))}
            options={[
              { value: 'DRAFT', label: 'Draft' },
              { value: 'PUBLISHED', label: 'Published' },
            ]}
          />

          <div className="divide-y divide-[var(--border-color)] border-t border-line pt-2">
            {[
              { key: 'allowRegistration', label: 'Allow new registrations' },
              { key: 'commentsEnabled', label: 'Enable comments platform-wide' },
              { key: 'requirePostReview', label: 'Require admin review before publishing' },
              { key: 'maintenanceMode', label: 'Maintenance mode' },
            ].map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center justify-between py-3.5 text-sm">
                <span className="font-medium text-content">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings[item.key])}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, [item.key]: e.target.checked }))
                  }
                  className="h-5 w-5 rounded border-line-strong text-primary-600 focus:ring-primary-500"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving}>
              Save settings
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
