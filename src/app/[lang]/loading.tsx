import { FeedSkeleton } from "@/components/feed/FeedSkeleton"

// Renders initial loading skeleton for the home feed page
export default function FeedLoading() {
  return (
    <div className="flex flex-col flex-1 bg-background font-sans">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 space-y-6 pb-20 md:pb-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-48 rounded-lg skeleton-shimmer" />
            <div className="h-4 w-72 rounded-md skeleton-shimmer" />
          </div>
          <div className="h-11 w-full md:w-80 rounded-xl skeleton-shimmer" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <div className="h-9 w-24 rounded-full shrink-0 skeleton-shimmer" />
          <div className="h-9 w-16 rounded-full shrink-0 skeleton-shimmer" />
          <div className="h-9 w-20 rounded-full shrink-0 skeleton-shimmer" />
          <div className="h-9 w-20 rounded-full shrink-0 skeleton-shimmer" />
          <div className="h-9 w-20 rounded-full shrink-0 skeleton-shimmer" />
        </div>

        <FeedSkeleton count={6} />
      </div>
    </div>
  )
}
