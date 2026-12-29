import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, EmptyState, ErrorMessage, LoadingSpinner } from '@/components/common';
import { PostEditorForm } from '@/components/editor/PostEditorForm';
import { postService } from '@/services/postService';
import { ROUTES } from '@/constants/routes';

export function EditPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLoading, setCoverLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await postService.getPostByIdForEdit(id);
        if (active) setPost(res.data?.post || null);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load post for editing.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUploadCover = async (file) => {
    setCoverLoading(true);
    try {
      const res = await postService.uploadCover(file);
      return res.data;
    } finally {
      setCoverLoading(false);
    }
  };

  const handleUpdate = async (payload) => {
    const res = await postService.updatePost(id, payload);
    setPost(res.data?.post || post);
    if (payload.status === 'PUBLISHED') {
      navigate(ROUTES.DASHBOARD_POSTS);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading article..." />;
  }

  if (error || !post) {
    return (
      <div className="space-y-4">
        {error && <ErrorMessage message={error} />}
        <EmptyState
          title="Post unavailable"
          description="This post could not be found or you do not have permission to edit it."
          action={
            <Link to={ROUTES.DASHBOARD_POSTS}>
              <Button>Back to My Posts</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <PostEditorForm
      key={post.id}
      initialPost={post}
      isEditing
      onSubmit={handleUpdate}
      onUploadCover={handleUploadCover}
      coverLoading={coverLoading}
    />
  );
}
