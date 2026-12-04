export default function ListingDetailLoading() {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 space-y-6">
      <div className="h-4 w-28 rounded-md skeleton-shimmer" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="h-5 w-20 rounded-full skeleton-shimmer" />
              <div className="h-5 w-16 rounded-full skeleton-shimmer" />
            </div>
            <div className="h-8 w-3/4 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-1/2 rounded-md skeleton-shimmer" />
          </div>

          <div className="aspect-video w-full rounded-2xl skeleton-shimmer" />

          <div className="space-y-3">
            <div className="h-6 w-32 rounded-md skeleton-shimmer" />
            <div className="h-24 w-full rounded-xl skeleton-shimmer" />
          </div>

          <div className="h-64 w-full rounded-2xl skeleton-shimmer" />
        </div>

        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
            <div className="h-8 w-1/2 rounded-lg skeleton-shimmer" />
            <div className="h-14 w-full rounded-xl skeleton-shimmer" />
            <div className="h-10 w-full rounded-xl skeleton-shimmer" />
          </div>

          <div className="p-5 rounded-2xl border border-border bg-card space-y-3">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-full skeleton-shimmer shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-4 w-2/3 rounded-md skeleton-shimmer" />
                <div className="h-3 w-1/2 rounded-md skeleton-shimmer" />
              </div>
            </div>
            <div className="h-10 w-full rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  )
}
