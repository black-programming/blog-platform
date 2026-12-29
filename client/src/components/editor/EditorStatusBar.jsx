import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { WritingStatistics } from './WritingStatistics';

function formatTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function EditorStatusBar({ html, saveState = 'idle', lastSavedAt = null, saveError = '' }) {
  return (
    <div className="flex flex-col gap-2 border-t border-line bg-surface-muted/40 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <WritingStatistics html={html} />

      <div className="flex items-center gap-2 text-xs font-medium">
        {saveState === 'saving' && (
          <span className="inline-flex items-center gap-1.5 text-primary-600 dark:text-primary-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Autosaving draft...
          </span>
        )}
        {saveState === 'saved' && lastSavedAt && (
          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Saved at {formatTime(lastSavedAt)}
          </span>
        )}
        {saveState === 'unsaved' && (
          <span className="text-amber-600 dark:text-amber-400">Unsaved changes</span>
        )}
        {saveState === 'error' && (
          <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400" title={saveError}>
            <AlertCircle className="h-3.5 w-3.5" />
            Autosave failed
          </span>
        )}
      </div>
    </div>
  );
}
