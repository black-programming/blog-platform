import { useEffect } from 'react';
import { Minimize2 } from 'lucide-react';
import { Button } from '@/components/common';

export function FullscreenEditor({ open, onClose, title = 'Distraction-free mode', children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return children;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-body)]">
      <div className="flex items-center justify-between border-b border-line glass-panel px-4 py-3 sm:px-8">
        <p className="text-sm font-bold text-content">{title}</p>
        <Button variant="secondary" size="sm" onClick={onClose}>
          <Minimize2 className="h-4 w-4" />
          Exit fullscreen
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-4xl">{children}</div>
      </div>
    </div>
  );
}
