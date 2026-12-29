import { Flag, PenLine, Reply, Trash2 } from 'lucide-react';

export function CommentActions({
  canReply = false,
  canEdit = false,
  canDelete = false,
  canReport = false,
  onReply,
  onEdit,
  onDelete,
  onReport,
}) {
  if (!canReply && !canEdit && !canDelete && !canReport) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-content-muted">
      {canReply && (
        <button
          type="button"
          onClick={onReply}
          className="inline-flex items-center gap-1 transition-colors hover:text-primary-600 dark:hover:text-primary-300"
        >
          <Reply className="h-3.5 w-3.5" />
          Reply
        </button>
      )}
      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 transition-colors hover:text-primary-600 dark:hover:text-primary-300"
        >
          <PenLine className="h-3.5 w-3.5" />
          Edit
        </button>
      )}
      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 transition-colors hover:text-rose-600 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      )}
      {canReport && (
        <button
          type="button"
          onClick={onReport}
          className="inline-flex items-center gap-1 transition-colors hover:text-amber-600 dark:hover:text-amber-400"
        >
          <Flag className="h-3.5 w-3.5" />
          Report
        </button>
      )}
    </div>
  );
}
