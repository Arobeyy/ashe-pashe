// Renders loading skeleton for admin moderation dashboard
export default function AdminLoading() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 space-y-6 pb-24 md:pb-12 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-5">
        <div className="space-y-2">
          <div className="h-8 w-52 rounded-lg bg-muted" />
          <div className="h-4 w-72 rounded-md bg-muted" />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="p-4 rounded-xl border border-border bg-card flex flex-col justify-between gap-3 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="size-8 rounded-lg bg-muted" />
            </div>
            <div className="h-8 w-16 rounded-lg bg-muted" />
          </div>
        ))}
      </div>

      <div className="flex items-center border-b border-border gap-6 pb-3">
        <div className="h-8 w-36 rounded-md bg-muted" />
        <div className="h-8 w-44 rounded-md bg-muted" />
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <div className="h-8 w-20 rounded-full bg-muted shrink-0" />
        <div className="h-8 w-24 rounded-full bg-muted shrink-0" />
        <div className="h-8 w-24 rounded-full bg-muted shrink-0" />
        <div className="h-8 w-16 rounded-full bg-muted shrink-0" />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-xl border border-border bg-card shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-5 w-20 rounded-full bg-muted" />
                <div className="h-5 w-16 rounded-full bg-muted" />
              </div>
              <div className="h-4 w-28 rounded bg-muted" />
            </div>
            <div className="h-14 w-full rounded-lg bg-muted/60" />
            <div className="flex items-center justify-between pt-2 border-t border-border/60">
              <div className="h-4 w-40 rounded bg-muted" />
              <div className="flex gap-2">
                <div className="h-9 w-24 rounded-lg bg-muted" />
                <div className="h-9 w-24 rounded-lg bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
