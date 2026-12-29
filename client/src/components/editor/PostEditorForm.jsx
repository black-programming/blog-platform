import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Eye, Link2, Save, Send } from 'lucide-react';
import { Badge, Button, ErrorMessage, Input, Textarea } from '@/components/common';
import { CoverImageUpload } from './CoverImageUpload';
import { PostPreviewModal } from './PostPreviewModal';
import { AdvancedEditor } from './AdvancedEditor';
import { useAuth } from '@/hooks/useAuth';
import { postService } from '@/services/postService';
import { estimateReadingTime, slugifyPreview } from '@/utils/postUtils';
import { cn } from '@/utils/format';

export function PostEditorForm({
  initialPost = null,
  isEditing = false,
  onSubmit,
  onUploadCover,
  coverLoading = false,
}) {
  const { user } = useAuth();

  const [title, setTitle] = useState(initialPost?.title || '');
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [content, setContent] = useState(initialPost?.content || '');
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage || '');
  const [coverImagePublicId, setCoverImagePublicId] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState(
    (initialPost?.categories || []).map((c) => c.id)
  );
  const [selectedTags, setSelectedTags] = useState(
    (initialPost?.tags || []).map((t) => t.id)
  );

  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [submitting, setSubmitting] = useState(''); // '' | 'DRAFT' | 'PUBLISHED'
  const [error, setError] = useState('');

  // Autosave state (prevents duplicate post creation & out-of-order overwrites)
  const postIdRef = useRef(initialPost?.id || null);
  const saveSeqRef = useRef(0);
  const isMountedRef = useRef(true);
  const [saveState, setSaveState] = useState('idle'); // idle | unsaved | saving | saved | error
  const [lastSavedAt, setLastSavedAt] = useState(initialPost?.updatedAt || null);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([postService.getCategories(), postService.getTags()])
      .then(([catRes, tagRes]) => {
        if (!active) return;
        setAvailableCategories(catRes.data?.categories || []);
        setAvailableTags(tagRes.data?.tags || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    if (!dirty) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  // Debounced autosave (3s) — updates existing draft or creates once
  useEffect(() => {
    if (!dirty || submitting) return undefined;
    if (title.trim().length < 3) return undefined;
    const stripped = content.replace(/<[^>]*>/g, ' ').trim();
    if (!stripped) return undefined;

    setSaveState('unsaved');
    const timer = setTimeout(async () => {
      const seq = ++saveSeqRef.current;
      setSaveState('saving');
      setSaveError('');
      try {
        const payload = {
          title: title.trim(),
          excerpt: excerpt.trim(),
          content,
          coverImage: coverImage.trim() || null,
          ...(coverImagePublicId !== null ? { coverImagePublicId } : {}),
          categoryIds: selectedCategories,
          tagIds: selectedTags,
          status: initialPost?.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
        };

        if (postIdRef.current) {
          await postService.updatePost(postIdRef.current, payload);
        } else {
          const res = await postService.createPost(payload);
          if (res.data?.post?.id) {
            postIdRef.current = res.data.post.id;
          }
        }

        // Ignore stale response if a newer autosave has already started
        if (isMountedRef.current && seq === saveSeqRef.current) {
          setSaveState('saved');
          setLastSavedAt(new Date().toISOString());
          setDirty(false);
        }
      } catch (err) {
        if (isMountedRef.current && seq === saveSeqRef.current) {
          setSaveState('error');
          setSaveError(err.message || 'Autosave failed');
        }
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [
    dirty,
    submitting,
    title,
    excerpt,
    content,
    coverImage,
    coverImagePublicId,
    selectedCategories,
    selectedTags,
    initialPost?.status,
  ]);

  const slugPreview = useMemo(() => slugifyPreview(title), [title]);
  const readingTime = useMemo(() => estimateReadingTime(content), [content]);

  const toggleId = (list, setList, id) => {
    setDirty(true);
    setList(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  };

  const handleCoverUpload = async (file) => {
    const res = await onUploadCover?.(file);
    if (res?.url) {
      setCoverImage(res.url);
      setCoverImagePublicId(res.publicId || null);
      setDirty(true);
    }
  };

  const handleAction = async (targetStatus) => {
    setError('');
    if (title.trim().length < 3) {
      setError('Please enter a title of at least 3 characters.');
      return;
    }
    const stripped = content.replace(/<[^>]*>/g, ' ').trim();
    if (!stripped) {
      setError('Please write some content before saving.');
      return;
    }

    // Cancel any in-flight autosave ordering race
    saveSeqRef.current += 1;
    setSubmitting(targetStatus);
    try {
      const payload = {
        title: title.trim(),
        excerpt: excerpt.trim(),
        content,
        coverImage: coverImage.trim() || null,
        ...(coverImagePublicId !== null ? { coverImagePublicId } : {}),
        categoryIds: selectedCategories,
        tagIds: selectedTags,
        status: targetStatus,
      };

      // If autosave already created a draft during this session on /create-post,
      // update that record instead of creating a duplicate.
      if (!isEditing && postIdRef.current) {
        await postService.updatePost(postIdRef.current, payload);
        if (targetStatus === 'PUBLISHED') {
          await postService.publishPost(postIdRef.current);
        }
        setDirty(false);
        setSaveState('saved');
        setLastSavedAt(new Date().toISOString());
        await onSubmit?.({ ...payload, _alreadySavedId: postIdRef.current });
        return;
      }

      await onSubmit?.(payload);
      setDirty(false);
      setSaveState('saved');
      setLastSavedAt(new Date().toISOString());
    } catch (err) {
      setError(err.message || 'Unable to save post.');
    } finally {
      setSubmitting('');
    }
  };

  const previewCategories = availableCategories.filter((c) => selectedCategories.includes(c.id));
  const previewTags = availableTags.filter((t) => selectedTags.includes(t.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-2xl font-extrabold text-content">
            {isEditing ? 'Edit Post' : 'Create Post'}
          </h2>
          {initialPost?.status && (
            <Badge tone={initialPost.status === 'PUBLISHED' ? 'success' : 'warning'}>
              {initialPost.status}
            </Badge>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-medium text-content-muted">
            <Clock className="h-3.5 w-3.5" />
            {readingTime} min read
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="ghost" size="sm" onClick={() => setPreviewOpen(true)}>
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={submitting === 'DRAFT'}
            disabled={Boolean(submitting)}
            onClick={() => handleAction('DRAFT')}
          >
            <Save className="h-4 w-4" />
            Save draft
          </Button>
          <Button
            type="button"
            size="sm"
            loading={submitting === 'PUBLISHED'}
            disabled={Boolean(submitting)}
            onClick={() => handleAction('PUBLISHED')}
          >
            <Send className="h-4 w-4" />
            {isEditing && initialPost?.status === 'PUBLISHED' ? 'Update & publish' : 'Publish'}
          </Button>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-5">
          <div className="editorial-card p-5 sm:p-6 space-y-4">
            <Input
              label="Article title"
              placeholder="Write a clear, memorable headline..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
            />

            <p className="flex items-center gap-1.5 text-xs text-content-muted">
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Slug preview:{' '}
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-content">
                  /blog/{slugPreview || 'your-post-slug'}
                </code>
              </span>
            </p>

            <Textarea
              label="Excerpt"
              rows={2}
              maxLength={500}
              placeholder="A brief summary shown on cards and search results..."
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value);
                setDirty(true);
              }}
            />
          </div>

          <div className="editorial-card p-4 sm:p-5 space-y-2.5">
            <label className="text-sm font-medium text-content">Content</label>
            <AdvancedEditor
              value={content}
              saveState={saveState}
              lastSavedAt={lastSavedAt}
              saveError={saveError}
              onChange={(html) => {
                setContent(html);
                setDirty(true);
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="editorial-card p-5">
            <CoverImageUpload
              value={coverImage}
              loading={coverLoading}
              onUploadFile={handleCoverUpload}
              onChange={({ url, publicId }) => {
                setCoverImage(url);
                setCoverImagePublicId(publicId);
                setDirty(true);
              }}
            />
          </div>

          <div className="editorial-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-content">Categories</h3>
            {availableCategories.length === 0 ? (
              <p className="text-xs text-content-muted">No categories available yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableCategories.map((cat) => {
                  const selected = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleId(selectedCategories, setSelectedCategories, cat.id)}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                        selected
                          ? 'gradient-btn'
                          : 'border border-line bg-surface-muted/60 text-content-secondary hover:border-primary-400 hover:text-content'
                      )}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="editorial-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-content">Tags</h3>
            {availableTags.length === 0 ? (
              <p className="text-xs text-content-muted">No tags available yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {availableTags.map((tag) => {
                  const selected = selectedTags.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleId(selectedTags, setSelectedTags, tag.id)}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                        selected
                          ? 'bg-primary-100 text-primary-700 border border-primary-300 dark:bg-primary-950/70 dark:text-primary-300 dark:border-primary-700'
                          : 'bg-surface-muted text-content-secondary border border-transparent hover:border-line-strong'
                      )}
                    >
                      #{tag.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <PostPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={title}
        excerpt={excerpt}
        content={content}
        coverImage={coverImage}
        readingTime={readingTime}
        author={user}
        categories={previewCategories}
        tags={previewTags}
      />
    </div>
  );
}
