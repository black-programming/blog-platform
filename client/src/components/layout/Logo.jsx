import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export function Logo({ compact = false }) {
  return (
    <Link to={ROUTES.HOME} className="inline-flex items-center gap-2.5 shrink-0 group">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-secondary-600 text-white shadow-soft transition-transform duration-200 group-hover:scale-105">
        <Feather className="h-4 w-4" />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight text-content">
          Blog<span className="gradient-text">Sphere</span>
        </span>
      )}
    </Link>
  );
}
