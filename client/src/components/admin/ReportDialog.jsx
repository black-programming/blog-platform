import { useState } from 'react';
import { CheckCircle2, Flag } from 'lucide-react';
import { Button, ErrorMessage, Modal, Select, Textarea } from '@/components/common';
import { adminService } from '@/services/adminService';

const reasons = [
  { value: 'SPAM', label: 'Spam or self-promotion' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content' },
  { value: 'HARASSMENT', label: 'Harassment or abuse' },
  { value: 'MISLEADING', label: 'Misleading information' },
  { value: 'COPYRIGHT', label: 'Copyright violation' },
  { value: 'OTHER', label: 'Other policy violation' },
];

export function ReportDialog({ open, onClose, targetType = 'POST', targetId }) {
  const [reason, setReason] = useState('SPAM');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleClose = () => {
    setDone(false);
    setError('');
    setDescription('');
    setReason('SPAM');
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await adminService.submitReport({
        targetType,
        targetId,
        reason,
        description: description.trim() || undefined,
      });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Report ${targetType === 'COMMENT' ? 'comment' : 'article'}`}
      description="Help keep BlogSphere respectful and accurate. Moderators review every report."
    >
      {done ? (
        <div className="space-y-4 py-2 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm text-content-secondary">
            Thank you. Your report has been queued for administrator review.
          </p>
          <Button onClick={handleClose} className="w-full">
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <ErrorMessage message={error} />}
          <Select
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            options={reasons}
          />
          <Textarea
            label="Details (optional)"
            rows={3}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share any context that helps moderators review this item..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" size="sm" loading={submitting}>
              <Flag className="h-3.5 w-3.5" />
              Submit report
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
