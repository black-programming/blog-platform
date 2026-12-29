import { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';

import { Modal } from '@/components/common';
import { FigureImage } from './ImageExtension';
import { EditorToolbar } from './EditorToolbar';
import { EditorBubbleMenu } from './EditorBubbleMenu';
import { ImageResizeControls } from './ImageResizeControls';
import { ImageUploadDialog } from './ImageUploadDialog';
import { LinkDialog } from './LinkDialog';
import { MediaLibrary } from './MediaLibrary';
import { EditorStatusBar } from './EditorStatusBar';
import { FullscreenEditor } from './FullscreenEditor';

const lowlight = createLowlight(common);

export function AdvancedEditor({
  value = '',
  onChange,
  placeholder = 'Start writing your story...',
  saveState = 'idle',
  lastSavedAt = null,
  saveError = '',
}) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3, 4] },
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      FigureImage,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          'article-prose min-h-[380px] max-w-none px-5 py-5 focus:outline-none text-base leading-relaxed',
      },
    },
    onUpdate({ editor: current }) {
      onChange?.(current.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  const editorShell = (
    <div className="overflow-hidden rounded-control border border-line-strong bg-surface focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20">
      <EditorToolbar
        editor={editor}
        onOpenLink={() => setLinkOpen(true)}
        onOpenImage={() => setImageOpen(true)}
        onOpenMediaLibrary={() => setMediaOpen(true)}
        onToggleFullscreen={() => setFullscreen(true)}
        isFullscreen={fullscreen}
      />

      <ImageResizeControls editor={editor} />

      <EditorBubbleMenu editor={editor} onOpenLink={() => setLinkOpen(true)} />

      <EditorContent editor={editor} />

      <EditorStatusBar
        html={value}
        saveState={saveState}
        lastSavedAt={lastSavedAt}
        saveError={saveError}
      />
    </div>
  );

  return (
    <>
      <FullscreenEditor
        open={fullscreen}
        onClose={() => setFullscreen(false)}
        title="Distraction-free writing"
      >
        {editorShell}
      </FullscreenEditor>

      <LinkDialog
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        initialUrl={editor?.getAttributes('link')?.href || ''}
        onSave={({ href, newTab }) => {
          editor
            ?.chain()
            .focus()
            .extendMarkRange('link')
            .setLink({
              href,
              target: newTab ? '_blank' : null,
              rel: newTab ? 'noopener noreferrer nofollow' : null,
            })
            .run();
        }}
        onRemove={() => {
          editor?.chain().focus().extendMarkRange('link').unsetLink().run();
        }}
      />

      <ImageUploadDialog
        open={imageOpen}
        onClose={() => setImageOpen(false)}
        onInsert={(attrs) => {
          editor?.chain().focus().setFigureImage(attrs).run();
        }}
      />

      <Modal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        title="Media Library"
        description="Select one of your uploaded images to insert into this article."
        className="max-w-3xl"
      >
        <MediaLibrary
          onSelect={(item) => {
            editor
              ?.chain()
              .focus()
              .setFigureImage({
                src: item.url,
                alt: item.altText || item.filename,
                caption: '',
                width: '100%',
                align: 'center',
              })
              .run();
            setMediaOpen(false);
          }}
        />
      </Modal>
    </>
  );
}
