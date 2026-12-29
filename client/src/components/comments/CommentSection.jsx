import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { Button, EmptyState, ErrorMessage, LoadingSpinner, Select } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { commentService } from '@/services/commentService';
import { ROUTES } from '@/constants/routes';
import { CommentForm } from './CommentForm';
import { CommentList } from './CommentList';
import { DeleteCommentDialog } from './DeleteCommentDialog';

const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

export function CommentSection({ postId }) {
  const { isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [totalVisible, setTotalVisible] = useState(0);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [sort, setSort] = useState('newest');

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadComments = useCallback(
    async (targetPage = 1, append = false) => {
      if (!postId) return;
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError('');

      try {
        const res = await commentService.getPostComments(postId, {
          page: targetPage,
          limit: 10,
          sort,
        });
        const nextItems = res.data?.comments || [];
        setComments((prev) => (append ? [...prev, ...nextItems] : nextItems));
        setTotalVisible(res.data?.totalVisibleComments ?? nextItems.length);
        setMeta(res.data?.meta || { page: 1, totalPages: 1 });
      } catch (err) {
        setError(err.message || 'Unable to load comments.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [postId, sort]
  );

  useEffect(() => {
    loadComments(1, false);
  }, [loadComments]);

  const handleCreate = async (content) => {
    await commentService.createComment(postId, content);
    await loadComments(1, false);
  };

  const handleReply = async (parentId, content) => {
    await commentService.createReply(parentId, content);
    await loadComments(1, false);
  };

  const handleEdit = async (commentId, content) => {
    await commentService.updateComment(commentId, content);
    await loadComments(1, false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await commentService.deleteComment(deleteTarget.id);
      await loadComments(1, false);
    } catch (err) {
      setError(err.message || 'Failed to delete comment.');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <section className="mt-14 border-t border-line pt-10" aria-labelledby="comments-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          <h2 id="comments-heading" className="text-xl font-bold text-content">
            Discussion ({totalVisible})
          </h2>
        </div>

        <div className="w-40">
          <Select
            aria-label="Sort comments"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            options={sortOptions}
          />
        </div>
      </div>

      <div className="editorial-card mt-6 p-5">
        {isAuthenticated ? (
          <CommentForm onSubmit={handleCreate} />
        ) : (
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm text-content-secondary">
              Sign in to join the conversation and leave a comment.
            </p>
            <div className="flex gap-2">
              <Link to={ROUTES.LOGIN}>
                <Button size="sm">Sign in</Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button variant="outline" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      {error && <ErrorMessage message={error} className="mt-5" />}

      {loading ? (
        <LoadingSpinner label="Loading comments..." />
      ) : comments.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={MessageSquare}
            title="No comments yet"
            description="Start the discussion by sharing your thoughts on this article."
          />
        </div>
      ) : (
        <CommentList
          comments={comments}
          hasMore={meta.page < meta.totalPages}
          loadingMore={loadingMore}
          onLoadMore={() => loadComments(meta.page + 1, true)}
          onReply={handleReply}
          onEdit={handleEdit}
          onDelete={(target) => setDeleteTarget(target)}
        />
      )}

      <DeleteCommentDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        hasReplies={Boolean(deleteTarget?.replies?.length > 0)}
      />
    </section>
  );
}
