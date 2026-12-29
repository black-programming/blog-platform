import { useMemo } from 'react';
import { Clock, FileText, Type } from 'lucide-react';

export function WritingStatistics({ html = '' }) {
  const stats = useMemo(() => {
    const plain = String(html)
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    const chars = plain.length;
    const readingTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, readingTime };
  }, [html]);

  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-content-muted">
      <span className="inline-flex items-center gap-1.5">
        <FileText className="h-3.5 w-3.5" />
        <strong className="font-semibold text-content">{stats.words}</strong> words
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Type className="h-3.5 w-3.5" />
        <strong className="font-semibold text-content">{stats.chars}</strong> chars
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5" />
        ~{stats.readingTime} min read
      </span>
    </div>
  );
}
