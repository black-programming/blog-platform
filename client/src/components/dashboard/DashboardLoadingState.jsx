export function DashboardLoadingState() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="editorial-card h-28 p-5">
            <div className="h-3.5 w-24 rounded bg-surface-muted" />
            <div className="mt-4 h-7 w-16 rounded bg-surface-muted" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="editorial-card h-64 p-5 bg-surface-muted/30" />
        <div className="editorial-card h-64 p-5 bg-surface-muted/30" />
      </div>
    </div>
  );
}
