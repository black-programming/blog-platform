import { useEffect, useState } from 'react';
import { AtSign, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Input } from '@/components/common';
import { profileService } from '@/services/profileService';

export function UsernameInput({ value, currentUsername, onChange, error }) {
  const [status, setStatus] = useState('idle'); // idle | checking | available | taken | invalid

  useEffect(() => {
    const trimmed = (value || '').trim().toLowerCase();
    if (!trimmed || trimmed === (currentUsername || '').toLowerCase()) {
      setStatus('idle');
      return undefined;
    }

    if (!/^[a-z0-9_-]{3,30}$/.test(trimmed)) {
      setStatus('invalid');
      return undefined;
    }

    let cancelled = false;
    setStatus('checking');

    const timer = setTimeout(async () => {
      try {
        const res = await profileService.checkUsername(trimmed);
        if (!cancelled) {
          setStatus(res.data?.available ? 'available' : 'taken');
        }
      } catch {
        if (!cancelled) setStatus('idle');
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, currentUsername]);

  const rightElement =
    status === 'checking' ? (
      <Loader2 className="h-4 w-4 animate-spin text-content-muted" />
    ) : status === 'available' ? (
      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
    ) : status === 'taken' ? (
      <XCircle className="h-4 w-4 text-rose-500" />
    ) : null;

  const helperText =
    status === 'available'
      ? 'Username is available.'
      : status === 'invalid'
        ? '3–30 chars: letters, numbers, underscores, hyphens.'
        : 'Used in your public author URL (/author/username).';

  const displayError =
    error || (status === 'taken' ? 'This username is already taken.' : '');

  return (
    <Input
      label="Username"
      leftIcon={AtSign}
      rightElement={rightElement}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      error={displayError}
      helperText={!displayError ? helperText : undefined}
      placeholder="your_username"
    />
  );
}
