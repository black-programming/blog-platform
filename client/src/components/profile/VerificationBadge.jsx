import { BadgeCheck, Clock } from 'lucide-react';
import { Badge } from '@/components/common';

export function VerificationBadge({ isVerified, showUnverified = false }) {
  if (isVerified) {
    return (
      <Badge tone="success" className="gap-1">
        <BadgeCheck className="h-3.5 w-3.5" />
        Verified
      </Badge>
    );
  }
  if (!showUnverified) return null;
  return (
    <Badge tone="warning" className="gap-1">
      <Clock className="h-3.5 w-3.5" />
      Unverified
    </Badge>
  );
}
