import { mergeAttributes, Node } from '@tiptap/core';

/**
 * Custom TipTap FigureImage extension supporting alt text, captions,
 * width presets (resize), and alignment (left / center / right).
 */
export const FigureImage = Node.create({
  name: 'figureImage',
  group: 'block',
  draggable: true,
  selectable: true,
  atom: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: '' },
      caption: { default: '' },
      width: { default: '100%' },
      align: { default: 'center' },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure[data-type="figure-image"]',
        getAttrs: (el) => {
          const img = el.querySelector('img');
          const cap = el.querySelector('figcaption');
          return {
            src: img?.getAttribute('src') || null,
            alt: img?.getAttribute('alt') || '',
            caption: cap?.textContent || '',
            width: el.getAttribute('data-width') || '100%',
            align: el.getAttribute('data-align') || 'center',
          };
        },
      },
      {
        tag: 'img[src]',
        getAttrs: (el) => ({
          src: el.getAttribute('src'),
          alt: el.getAttribute('alt') || '',
          caption: el.getAttribute('title') || '',
          width: el.getAttribute('data-width') || '100%',
          align: el.getAttribute('data-align') || 'center',
        }),
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { src, alt, caption, width, align } = HTMLAttributes;
    const alignClass =
      align === 'left'
        ? 'mr-auto'
        : align === 'right'
          ? 'ml-auto'
          : 'mx-auto';

    const children = [
      [
        'img',
        mergeAttributes({
          src,
          alt: alt || '',
          loading: 'lazy',
          'data-width': width || '100%',
          'data-align': align || 'center',
          style: `width: ${width || '100%'};`,
          class: `rounded-xl border border-line object-cover ${alignClass}`,
        }),
      ],
    ];

    if (caption) {
      children.push([
        'figcaption',
        { class: 'mt-2 text-center text-xs text-content-muted italic' },
        caption,
      ]);
    }

    return [
      'figure',
      {
        'data-type': 'figure-image',
        'data-width': width || '100%',
        'data-align': align || 'center',
        class: `my-6 ${alignClass}`,
        style: `width: ${width || '100%'};`,
      },
      ...children,
    ];
  },

  addCommands() {
    return {
      setFigureImage:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
      updateFigureImage:
        (options) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, options);
        },
    };
  },
});
