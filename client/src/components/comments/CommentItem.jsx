import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/format';
import { CommentActions } from './CommentActions';
import { CommentEditor } from './CommentEditor';
import { ReplyForm } from './ReplyForm';
import { ReplyList } from './ReplyList';
import { ReportDialog } from '@/components/admin/ReportDialog';

export function CommentItem({
  comment,
  isReply = false,
  onReply,
  onEdit,
  onDelete,
}) {
  const { user, isAuthenticated } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const isOwner = Boolean(user && comment.author?.id && user.id === comment.author.id);
  const isAdmin = user?.role === 'ADMIN';
  const isDeleted = Boolean(comment.isDeleted || comment.status === 'DELETED');

  const canReply = isAuthenticated && !isReply && !isDeleted;
  const canEdit = !isDeleted && (isOwner || isAdmin);
  const canDelete = !isDeleted && (isOwner || isAdmin);
  const canReport = isAuthenticated && !isOwner && !isDeleted;

  const handleSaveEdit = async (newContent) => {
    await onEdit?.(comment.id, newContent);
    setEditing(false);
  };

  const handlePostReply = async (content) => {
    await onReply?.(comment.id, content);
    setReplyOpen(false);
  };

  return (
    <div className={isReply ? 'rounded-xl border border-line bg-surface-muted/35 p-4' : 'editorial-card p-5'}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            src={comment.author?.avatar}
            name={isDeleted ? 'Deleted' : comment.author?.name}
            size={isReply ? 'xs' : 'sm'}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {!isDeleted && comment.author?.username ? (
                <Link
                  to={ROUTES.AUTHOR_PROFILE(comment.author.username)}
                  className="truncate text-sm font-semibold text-content hover:text-primary-600 dark:hover:text-primary-300"
                >
                  {comment.author.name}
                </Link>
              ) : (
                <span className="text-sm font-semibold text-content-muted">
                  {comment.author?.name || 'Deleted user'}
                </span>
              )}
              {comment.isEdited && !isDeleted && (
                <span className="text-[11px] font-medium text-content-muted">(edited)</span>
              )}
            </div>
            <p className="text-xs text-content-muted">{formatDate(comment.createdAt)}</p>
          </div>
        </div>
      </div>

      {editing ? (
        <CommentEditor
          initialValue={comment.content}
          onSave={handleSaveEdit}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <p
          className={`mt-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
            isDeleted ? 'italic text-content-muted' : 'text-content-secondary'
          }`}
        >
          {comment.content}
        </p>
      )}

      {!editing && (
        <CommentActions
          canReply={canReply}
          canEdit={canEdit}
          canDelete={canDelete}
          canReport={canReport}
          onReply={() => setReplyOpen((prev) => !prev)}
          onEdit={() => setEditing(true)}
          onDelete={() => onDelete?.(comment)}
          onReport={() => setReportOpen(true)}
        />
      )}

      {canReport && (
        <ReportDialog
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType="COMMENT"
          targetId={comment.id}
        />
      )}

      {replyOpen && (
        <ReplyForm
          replyToName={comment.author?.name}
          onSubmit={handlePostReply}
          onCancel={() => setReplyOpen(false)}
        />
      )}

      {!isReply && comment.replies?.length > 0 && (
        <ReplyList replies={comment.replies} onEdit={onEdit} onDelete={onDelete} />
      )}
    </div>
  );
}
