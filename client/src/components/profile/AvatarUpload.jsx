import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { Avatar, Button, ErrorMessage } from '@/components/common';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function AvatarUpload({
  avatar,
  name,
  onUpload,
  onRemove,
  loading = false,
}) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');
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
      setError('Image must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);

    try {
      await onUpload?.(file);
      setPreview('');
    } catch (err) {
      setPreview('');
      setError(err.message || 'Failed to upload avatar.');
    } finally {
      URL.revokeObjectURL(objectUrl);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Avatar src={preview || avatar} name={name} size="xl" />
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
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
              onClick={() => inputRef.current?.click()}
            >
              <Camera className="h-4 w-4" />
              Change photo
            </Button>
            {avatar && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={loading}
                onClick={() => {
                  setError('');
                  onRemove?.();
                }}
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-content-muted">
            JPG, PNG, or WebP up to 5 MB. Stored via Cloudinary.
          </p>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}
    </div>
  );
}
