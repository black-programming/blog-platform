import { Button } from '@/components/common';
import { CommentItem } from './CommentItem';

export function CommentList({
  comments = [],
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  onReply,
  onEdit,
  onDelete,
}) {
  return (
    <div className="mt-6 space-y-4">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onReply={onReply}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}

      {hasMore && (
        <div className="pt-2 text-center">
          <Button variant="outline" size="sm" loading={loadingMore} onClick={onLoadMore}>
            Load more comments
          </Button>
        </div>
      )}
    </div>
  );
}
