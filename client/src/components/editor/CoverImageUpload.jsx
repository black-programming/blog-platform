import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Button, ErrorMessage, Input } from '@/components/common';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function CoverImageUpload({ value, onChange, onUploadFile, loading = false }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPG, JPEG, PNG, and WebP images are supported.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('Cover image must not exceed 5 MB.');
      e.target.value = '';
      return;
    }

    try {
      await onUploadFile?.(file);
    } catch (err) {
      setError(err.message || 'Cover upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-medium text-content">Cover image</label>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange?.({ url: '', publicId: null })}
            className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove cover
          </Button>
        )}
      </div>

      {value ? (
        <div className="overflow-hidden rounded-card border border-line bg-surface-muted">
          <img src={value} alt="Post cover preview" className="aspect-[16/9] w-full object-cover" />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-card border-2 border-dashed border-line-strong bg-surface-muted/40 px-6 py-8 text-center">
          <ImagePlus className="h-7 w-7 text-primary-500" />
          <p className="mt-2 text-sm font-medium text-content">Upload a cover image</p>
          <p className="mt-0.5 text-xs text-content-muted">
            JPG, PNG, or WebP up to 5 MB (Cloudinary) — or paste a direct image URL below.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={loading}
            className="mt-4"
            onClick={() => inputRef.current?.click()}
          >
            Choose file
          </Button>
        </div>
      )}

      <Input
        placeholder="https://images.unsplash.com/... (optional direct image URL)"
        value={value || ''}
        onChange={(e) => onChange?.({ url: e.target.value, publicId: null })}
      />

      {error && <ErrorMessage message={error} />}
    </div>
  );
}
