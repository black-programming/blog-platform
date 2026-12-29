import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/common';
import { ConfirmationModal } from './ConfirmationModal';

export function DangerZone() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="rounded-card border border-rose-200 bg-rose-50/60 p-6 dark:border-rose-900/60 dark:bg-rose-950/25">
      <div className="flex items-start gap-3">
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-rose-900 dark:text-rose-200">
            Delete Account
          </h3>
          <p className="mt-1 text-sm text-rose-800/80 dark:text-rose-300/80">
            Permanently remove your BlogSphere account, profile, and authored content.
            Account deletion is prepared as a UI placeholder and is not yet enabled.
          </p>
          <div className="mt-4">
            <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
              Delete account
            </Button>
          </div>
        </div>
      </div>

      <ConfirmationModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Account deletion unavailable"
        message="Account deletion is intentionally disabled in Phase 5. No data was modified."
        confirmLabel="Got it"
        danger
      />
    </div>
  );
}
