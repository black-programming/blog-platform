import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CommentItem } from './CommentItem';

export function ReplyList({ replies = [], onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(true);

  if (!replies || replies.length === 0) return null;

  return (
    <div className="mt-4 border-l-2 border-primary-200/80 pl-4 dark:border-primary-900/70 sm:pl-5">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-300"
      >
        {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        {expanded ? 'Hide' : 'Show'} {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
      </button>

      {expanded && (
        <div className="space-y-3">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              isReply
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
