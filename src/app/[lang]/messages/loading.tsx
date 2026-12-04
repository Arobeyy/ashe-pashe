// Renders loading skeleton for messages inbox split layout
export default function MessagesLoading() {
  return (
    <div className="flex-1 flex h-[calc(100vh-4rem)] md:h-screen overflow-hidden bg-background">
      <div className="w-full md:w-80 lg:w-96 shrink-0 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border space-y-3">
          <div className="h-6 w-32 rounded-md skeleton-shimmer" />
          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
        </div>
        <div className="p-3 space-y-2.5 flex-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl border border-border/50 bg-card/50">
              <div className="size-10 rounded-full shrink-0 skeleton-shimmer" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-28 rounded skeleton-shimmer" />
                <div className="h-3 w-40 rounded skeleton-shimmer" />
              </div>
              <div className="h-3 w-10 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>

      <div className="hidden md:flex flex-1 flex-col">
        <div className="px-4 py-3 border-b border-border flex items-center gap-3">
          <div className="size-9 rounded-full skeleton-shimmer" />
          <div className="space-y-1.5">
            <div className="h-4 w-32 rounded skeleton-shimmer" />
            <div className="h-3 w-20 rounded skeleton-shimmer" />
          </div>
        </div>
        <div className="flex-1 p-6 space-y-4">
          <div className="h-12 w-64 rounded-2xl skeleton-shimmer" />
          <div className="h-12 w-56 rounded-2xl ml-auto skeleton-shimmer" />
          <div className="h-16 w-72 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    </div>
  )
}
