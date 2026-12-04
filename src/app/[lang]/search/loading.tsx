// Renders loading skeleton for search page with filter bar and split list/map layout
export default function SearchLoading() {
  return (
    <div className="flex flex-col flex-1 bg-background w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-5 space-y-4 pb-20 md:pb-8">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="h-11 flex-1 max-w-xl rounded-xl skeleton-shimmer" />
        <div className="flex items-center gap-2">
          <div className="h-10 w-24 rounded-lg skeleton-shimmer" />
          <div className="h-10 w-24 rounded-lg skeleton-shimmer" />
          <div className="h-10 w-28 rounded-lg skeleton-shimmer" />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <div className="h-8 w-24 rounded-full shrink-0 skeleton-shimmer" />
        <div className="h-8 w-24 rounded-full shrink-0 skeleton-shimmer" />
        <div className="h-8 w-28 rounded-full shrink-0 skeleton-shimmer" />
        <div className="h-8 w-24 rounded-full shrink-0 skeleton-shimmer" />
        <div className="h-8 w-28 rounded-full shrink-0 skeleton-shimmer" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="aspect-video w-full skeleton-shimmer" />
              <div className="p-4 space-y-2.5">
                <div className="h-4 w-4/5 rounded skeleton-shimmer" />
                <div className="h-5 w-1/3 rounded skeleton-shimmer" />
                <div className="h-3 w-2/3 rounded skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>

        <div className="hidden lg:block lg:col-span-5">
          <div className="h-96 w-full rounded-2xl border border-border skeleton-shimmer" />
        </div>
      </div>
    </div>
  )
}
