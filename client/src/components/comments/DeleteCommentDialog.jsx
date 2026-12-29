import { ConfirmDialog } from '@/components/common';

export function DeleteCommentDialog({ open, onClose, onConfirm, hasReplies = false }) {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete comment?"
      message={
        hasReplies
          ? 'This comment has replies. It will be replaced with a deleted placeholder so replies remain intact.'
          : 'Are you sure you want to delete this comment?'
      }
      confirmLabel="Delete"
      danger
    />
  );
}
