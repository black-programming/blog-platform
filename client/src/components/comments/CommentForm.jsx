import { useState } from 'react';
import { Button, ErrorMessage, Textarea } from '@/components/common';

const MAX_LEN = 1500;

export function CommentForm({
  onSubmit,
  onCancel,
  initialValue = '',
  submitLabel = 'Post comment',
  placeholder = 'Share a thoughtful response...',
  label = 'Join the conversation',
  rows = 3,
}) {
  const [content, setContent] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = content.trim();
    if (!trimmed) {
      setError('Comment cannot be empty.');
      return;
    }
    if (trimmed.length > MAX_LEN) {
      setError(`Comment must not exceed ${MAX_LEN} characters.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onSubmit?.(trimmed);
      if (!initialValue) setContent('');
    } catch (err) {
      setError(err.message || 'Unable to submit comment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
      {error && <ErrorMessage message={error} />}
      <Textarea
        label={label}
        rows={rows}
        maxLength={MAX_LEN}
        value={content}
        onChange={(e) => {
          setContent(e.target.value);
          if (error) setError('');
        }}
        placeholder={placeholder}
      />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-content-muted">
          {content.length} / {MAX_LEN}
        </p>
        <div className="flex items-center gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            loading={submitting}
            disabled={submitting || !content.trim()}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
