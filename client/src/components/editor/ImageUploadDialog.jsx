import { useRef, useState } from 'react';
import { ImagePlus, RefreshCw, UploadCloud } from 'lucide-react';
import { Button, ErrorMessage, Input, Modal } from '@/components/common';
import { MediaLibrary } from './MediaLibrary';
import { mediaService } from '@/services/mediaService';
import { cn } from '@/utils/format';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function ImageUploadDialog({ open, onClose, onInsert }) {
  const inputRef = useRef(null);
  const [tab, setTab] = useState('upload'); // upload | url | library
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [caption, setCaption] = useState('');
  const [align, setAlign] = useState('center');
  const [width, setWidth] = useState('100%');

  const [lastFile, setLastFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMediaId, setSelectedMediaId] = useState(null);

  const resetAndClose = () => {
    setError('');
    setProgress(0);
    setUploading(false);
    setLastFile(null);
    setUrl('');
    setAlt('');
    setCaption('');
    setSelectedMediaId(null);
    onClose?.();
  };

  const performUpload = async (file) => {
    setError('');
    setProgress(0);
    setLastFile(file);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPG, JPEG, PNG, WebP, and GIF images are supported.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('Image size must not exceed 5 MB.');
      return;
    }

    setUploading(true);
    try {
      const res = await mediaService.uploadMedia(file, {
        altText: alt.trim(),
        onProgress: setProgress,
      });
      if (res.data?.media?.url) {
        setUrl(res.data.media.url);
        setSelectedMediaId(res.data.media.id);
        setTab('url');
      }
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleInsert = () => {
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please upload an image, select one from your library, or enter a URL.');
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      setError('Image URL must start with http:// or https://');
      return;
    }
    onInsert?.({
      src: trimmed,
      alt: alt.trim(),
      caption: caption.trim(),
      align,
      width,
    });
    resetAndClose();
  };

  return (
    <Modal
      open={open}
      onClose={resetAndClose}
      title="Insert Image"
      description="Upload via Cloudinary, pick from your Media Library, or insert by URL."
      className="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
          {[
            { id: 'upload', label: 'Upload' },
            { id: 'library', label: 'Media Library' },
            { id: 'url', label: 'Image URL' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setError('');
              }}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                tab === item.id
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                  : 'text-content-secondary hover:bg-surface-muted'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="space-y-2">
            <ErrorMessage message={error} />
            {tab === 'upload' && lastFile && !uploading && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => performUpload(lastFile)}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry upload
              </Button>
            )}
          </div>
        )}

        {tab === 'upload' && (
          <div className="flex flex-col items-center justify-center rounded-card border-2 border-dashed border-line-strong bg-surface-muted/40 px-6 py-10 text-center">
            <UploadCloud className="h-8 w-8 text-primary-500" />
            <p className="mt-2 text-sm font-medium text-content">
              Drop an image or browse your device
            </p>
            <p className="mt-0.5 text-xs text-content-muted">
              JPG, JPEG, PNG, WebP, or GIF up to 5 MB.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) performUpload(file);
                e.target.value = '';
              }}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={uploading}
              className="mt-4"
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
              Choose image
            </Button>

            {uploading && (
              <div className="mt-4 w-full max-w-xs space-y-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full bg-primary-600 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-content-muted">{progress}% uploaded</p>
              </div>
            )}
          </div>
        )}

        {tab === 'library' && (
          <MediaLibrary
            selectedId={selectedMediaId}
            onSelect={(item) => {
              setSelectedMediaId(item.id);
              setUrl(item.url);
              if (!alt && item.altText) setAlt(item.altText);
            }}
          />
        )}

        {tab === 'url' && (
          <div className="space-y-3">
            <Input
              label="Image URL"
              placeholder="https://images.unsplash.com/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            {url && /^https?:\/\//i.test(url) && (
              <div className="overflow-hidden rounded-xl border border-line bg-surface-muted max-h-48">
                <img src={url} alt={alt || 'Preview'} className="h-full w-full object-contain" />
              </div>
            )}
          </div>
        )}

        {/* Shared image metadata */}
        <div className="grid gap-3 sm:grid-cols-2 border-t border-line pt-4">
          <Input
            label="Alt text"
            placeholder="Describe image for accessibility"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
          />
          <Input
            label="Caption (optional)"
            placeholder="Shown below the image"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-medium text-content-muted mr-1">Align:</span>
            {['left', 'center', 'right'].map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setAlign(pos)}
                className={cn(
                  'rounded-md px-2.5 py-1 capitalize font-medium',
                  align === pos
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                    : 'bg-surface-muted text-content-secondary'
                )}
              >
                {pos}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-medium text-content-muted mr-1">Width:</span>
            {['50%', '75%', '100%'].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWidth(w)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium',
                  width === w
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300'
                    : 'bg-surface-muted text-content-secondary'
                )}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-line pt-4">
          <Button type="button" variant="outline" size="sm" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={handleInsert} disabled={uploading}>
            Insert image
          </Button>
        </div>
      </div>
    </Modal>
  );
}
