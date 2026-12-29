import sanitizeHtml from 'sanitize-html';

/**
 * Generate an SEO-friendly URL slug from a title string.
 */
export function slugifyTitle(title = '') {
  const cleaned = String(title)
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 200);

  return cleaned || 'untitled-post';
}

/**
 * Strict server-side HTML sanitization to prevent XSS while preserving
 * Phase 7 rich-text formatting, captions, alignment, colors, and approved embeds.
 */
export function sanitizePostHtml(rawHtml = '') {
  return sanitizeHtml(String(rawHtml), {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'p', 'br', 'hr', 'span',
      'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'sub', 'sup',
      'ul', 'ol', 'li', 'blockquote',
      'pre', 'code',
      'a', 'img', 'figure', 'figcaption',
      'iframe',
    ],
    allowedAttributes: {
      '*': ['style'],
      a: ['href', 'target', 'rel', 'title'],
      img: ['src', 'alt', 'title', 'width', 'height', 'data-align', 'data-width', 'loading'],
      figure: ['data-align', 'data-width', 'class'],
      mark: ['data-color', 'style'],
      code: ['class'],
      iframe: ['src', 'width', 'height', 'allow', 'allowfullscreen', 'frameborder', 'title'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/],
        color: [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/],
        'background-color': [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/],
        width: [/^\d{1,3}%$/, /^\d{2,4}px$/],
      },
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    allowIframeRelativeUrls: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', {
        rel: 'noopener noreferrer nofollow',
        target: '_blank',
      }),
    },
  });
}

/**
 * Strip HTML tags to plain text for validation and reading-time calculation.
 */
export function stripHtmlToText(html = '') {
  return sanitizeHtml(String(html), {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Estimate reading time in minutes (average 200 words per minute, min 1 min).
 */
export function calculateReadingTime(htmlOrText = '') {
  const plain = stripHtmlToText(htmlOrText);
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
