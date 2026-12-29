import { CommentForm } from './CommentForm';

export function ReplyForm({ onSubmit, onCancel, replyToName }) {
  return (
    <div className="mt-3 rounded-xl border border-line bg-surface-muted/40 p-3.5">
      <CommentForm
        label={replyToName ? `Reply to ${replyToName}` : 'Write a reply'}
        placeholder="Write your reply..."
        submitLabel="Post reply"
        rows={2}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    </div>
  );
}
