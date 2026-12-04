// Renders loading skeleton for the multi-step listing creation wizard
export default function PostLoading() {
  return (
    <div className="min-h-screen bg-background pb-28 md:pb-16">
      <div className="border-b border-border bg-card/60 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-3 sm:py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-lg skeleton-shimmer" />
          <div className="space-y-1.5">
            <div className="h-5 w-44 rounded skeleton-shimmer" />
            <div className="h-3 w-64 rounded skeleton-shimmer hidden sm:block" />
          </div>
        </div>
        <div className="h-9 w-40 rounded-xl skeleton-shimmer" />
      </div>

      <div className="w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-6 space-y-6">
        <div className="hidden sm:grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 rounded-xl skeleton-shimmer" />
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
          <div className="space-y-2 border-b border-border/60 pb-4">
            <div className="h-6 w-48 rounded skeleton-shimmer" />
            <div className="h-3.5 w-72 rounded skeleton-shimmer" />
          </div>
          <div className="space-y-4">
            <div className="h-11 w-full rounded-xl skeleton-shimmer" />
            <div className="grid grid-cols-3 gap-3">
              <div className="h-20 rounded-xl skeleton-shimmer" />
              <div className="h-20 rounded-xl skeleton-shimmer" />
              <div className="h-20 rounded-xl skeleton-shimmer" />
            </div>
            <div className="h-28 w-full rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  )
}
