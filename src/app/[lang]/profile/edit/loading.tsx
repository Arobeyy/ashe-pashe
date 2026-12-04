// Renders loading skeleton for profile edit form
export default function ProfileEditLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 md:py-8 pb-24 md:pb-12 space-y-6">
        <div className="space-y-2 border-b border-border pb-5">
          <div className="h-7 w-40 rounded-lg skeleton-shimmer" />
          <div className="h-4 w-72 rounded-md skeleton-shimmer" />
        </div>

        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="h-40 w-full skeleton-shimmer" />
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="size-20 rounded-full skeleton-shimmer shrink-0" />
              <div className="h-9 w-32 rounded-lg skeleton-shimmer" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-11 rounded-xl skeleton-shimmer" />
              <div className="h-11 rounded-xl skeleton-shimmer" />
              <div className="h-11 rounded-xl skeleton-shimmer" />
              <div className="h-11 rounded-xl skeleton-shimmer" />
            </div>
            <div className="h-28 w-full rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>
    </div>
  )
}
