export function ProfileSkeleton() {
  return (
    <div className="editorial-card p-6 sm:p-8 animate-pulse" aria-hidden="true">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="h-20 w-20 rounded-full bg-surface-muted" />
        <div className="flex-1 space-y-2.5">
          <div className="h-6 w-48 rounded-md bg-surface-muted" />
          <div className="h-4 w-32 rounded-md bg-surface-muted" />
          <div className="h-4 w-full max-w-md rounded-md bg-surface-muted" />
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="h-16 rounded-control bg-surface-muted" />
        <div className="h-16 rounded-control bg-surface-muted" />
        <div className="h-16 rounded-control bg-surface-muted" />
      </div>
    </div>
  );
}
