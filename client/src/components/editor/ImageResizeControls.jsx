import { AlignCenter, AlignLeft, AlignRight, Trash2 } from 'lucide-react';
import { cn } from '@/utils/format';

export function ImageResizeControls({ editor }) {
  if (!editor || !editor.isActive('figureImage')) return null;

  const attrs = editor.getAttributes('figureImage');

  const update = (patch) => {
    editor.chain().focus().updateFigureImage(patch).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line bg-primary-50/70 px-3 py-1.5 text-xs dark:bg-primary-950/40">
      <span className="font-semibold text-primary-700 dark:text-primary-300">Image:</span>

      <div className="flex items-center gap-1">
        {[
          { value: 'left', icon: AlignLeft, label: 'Align left' },
          { value: 'center', icon: AlignCenter, label: 'Align center' },
          { value: 'right', icon: AlignRight, label: 'Align right' },
        ].map(({ value, icon: Icon, label }) => (
          <button
            key={value}
            type="button"
            title={label}
            onClick={() => update({ align: value })}
            className={cn(
              'rounded p-1 transition-colors',
              attrs.align === value
                ? 'bg-primary-600 text-white'
                : 'text-content-secondary hover:bg-surface'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>

      <span className="h-4 w-px bg-line-strong" />

      <div className="flex items-center gap-1">
        {['40%', '60%', '75%', '100%'].map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => update({ width: w })}
            className={cn(
              'rounded px-2 py-0.5 font-semibold transition-colors',
              attrs.width === w
                ? 'bg-primary-600 text-white'
                : 'text-content-secondary hover:bg-surface'
            )}
          >
            {w}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => editor.chain().focus().deleteSelection().run()}
        className="ml-auto inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Remove
      </button>
    </div>
  );
}
