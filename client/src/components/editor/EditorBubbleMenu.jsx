import { BubbleMenu } from '@tiptap/react/menus';
import { Bold, Code, Highlighter, Italic, Link as LinkIcon, Underline } from 'lucide-react';
import { cn } from '@/utils/format';

export function EditorBubbleMenu({ editor, onOpenLink }) {
  if (!editor) return null;

  const btn = (active) =>
    cn(
      'inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors',
      active
        ? 'bg-primary-600 text-white'
        : 'text-content-secondary hover:bg-surface-muted hover:text-content'
    );

  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ duration: 150 }}
      shouldShow={({ state }) => {
        const { from, to } = state.selection;
        return from !== to && !editor.isActive('figureImage');
      }}
      className="flex items-center gap-0.5 rounded-xl glass-strong p-1 shadow-elevated"
    >
      <button
        type="button"
        aria-label="Bold"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={btn(editor.isActive('bold'))}
      >
        <Bold className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Italic"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={btn(editor.isActive('italic'))}
      >
        <Italic className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Underline"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={btn(editor.isActive('underline'))}
      >
        <Underline className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Highlight"
        onClick={() => editor.chain().focus().toggleHighlight({ color: '#fef08a' }).run()}
        className={btn(editor.isActive('highlight'))}
      >
        <Highlighter className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Inline code"
        onClick={() => editor.chain().focus().toggleCode().run()}
        className={btn(editor.isActive('code'))}
      >
        <Code className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Link"
        onClick={onOpenLink}
        className={btn(editor.isActive('link'))}
      >
        <LinkIcon className="h-3.5 w-3.5" />
      </button>
    </BubbleMenu>
  );
}
