import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PostEditorForm } from '@/components/editor/PostEditorForm';
import { postService } from '@/services/postService';
import { ROUTES } from '@/constants/routes';

export function CreatePostPage() {
  const navigate = useNavigate();
  const [coverLoading, setCoverLoading] = useState(false);

  const handleUploadCover = async (file) => {
    setCoverLoading(true);
    try {
      const res = await postService.uploadCover(file);
      return res.data;
    } finally {
      setCoverLoading(false);
    }
  };

  const handleCreate = async (payload) => {
    if (payload._alreadySavedId) {
      if (payload.status === 'DRAFT') {
        navigate(ROUTES.DASHBOARD_EDIT(payload._alreadySavedId), { replace: true });
        return;
      }
      navigate(ROUTES.DASHBOARD_POSTS);
      return;
    }
    const res = await postService.createPost(payload);
    const createdId = res.data?.post?.id;
    if (createdId && payload.status === 'DRAFT') {
      navigate(ROUTES.DASHBOARD_EDIT(createdId), { replace: true });
      return;
    }
    navigate(ROUTES.DASHBOARD_POSTS);
  };

  return (
    <PostEditorForm
      onSubmit={handleCreate}
      onUploadCover={handleUploadCover}
      coverLoading={coverLoading}
    />
  );
}
