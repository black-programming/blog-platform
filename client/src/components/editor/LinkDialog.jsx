import { useEffect, useState } from 'react';
import { Link2, Trash2 } from 'lucide-react';
import { Button, ErrorMessage, Input, Modal } from '@/components/common';

export function LinkDialog({ open, onClose, initialUrl = '', onSave, onRemove }) {
  const [url, setUrl] = useState(initialUrl);
  const [newTab, setNewTab] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setUrl(initialUrl || '');
      setNewTab(true);
      setError('');
    }
  }, [open, initialUrl]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a URL.');
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:' && parsed.protocol !== 'mailto:') {
        setError('Only http://, https://, and mailto: URLs are allowed.');
        return;
      }
    } catch {
      setError('Please enter a valid URL (e.g. https://example.com).');
      return;
    }
    onSave?.({ href: trimmed, newTab });
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialUrl ? 'Edit link' : 'Insert link'}
      description="Add a safe external or mailto hyperlink."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorMessage message={error} />}
        <Input
          label="Destination URL"
          leftIcon={Link2}
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <label className="inline-flex items-center gap-2 text-xs text-content-secondary">
          <input
            type="checkbox"
            checked={newTab}
            onChange={(e) => setNewTab(e.target.checked)}
            className="h-4 w-4 rounded border-line-strong text-primary-600 focus:ring-primary-500"
          />
          Open link in a new tab (`rel="noopener noreferrer"`)
        </label>

        <div className="flex items-center justify-between gap-3 pt-2">
          {initialUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onRemove?.();
                onClose?.();
              }}
              className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              <Trash2 className="h-4 w-4" />
              Remove link
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Apply link
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
