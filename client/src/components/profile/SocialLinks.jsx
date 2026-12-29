import { Github, Globe, Linkedin, Twitter } from 'lucide-react';
import { cn } from '@/utils/format';

export function SocialLinks({ website, socialLinks = {}, className = '' }) {
  const items = [
    website && { label: 'Website', href: website, icon: Globe },
    socialLinks?.github && { label: 'GitHub', href: socialLinks.github, icon: Github },
    socialLinks?.linkedin && { label: 'LinkedIn', href: socialLinks.linkedin, icon: Linkedin },
    socialLinks?.twitter && { label: 'X / Twitter', href: socialLinks.twitter, icon: Twitter },
  ].filter(Boolean);

  if (items.length === 0) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {items.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-muted/60 px-3 py-1.5 text-xs font-medium text-content-secondary transition-colors hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-300"
        >
          <Icon className="h-3.5 w-3.5" />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
