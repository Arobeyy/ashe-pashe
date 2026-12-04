import { FeedSkeleton } from "@/components/feed/FeedSkeleton"

// Renders loading skeleton for saved bookmarks page
export default function SavedLoading() {
  return (
    <div className="flex flex-col flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 pb-20 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-44 rounded-lg skeleton-shimmer" />
            <div className="h-5 w-16 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-4 w-64 rounded-md skeleton-shimmer" />
        </div>

        <div className="flex items-center gap-2">
          <div className="h-8 w-32 rounded-lg skeleton-shimmer" />
          <div className="h-8 w-16 rounded-lg skeleton-shimmer" />
        </div>
      </div>

      <div className="mt-6 flex-1">
        <FeedSkeleton count={6} />
      </div>
    </div>
  )
}
