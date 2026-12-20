export default function DashboardLoading() {
  return (
    <main
      aria-label="Loading dashboard"
      className="min-h-screen bg-canvas p-5 sm:p-8"
    >
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        <div className="h-8 w-48 rounded-lg bg-border/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-32 rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
        <div className="h-80 rounded-2xl border border-border bg-surface" />
      </div>
    </main>
  );
}
