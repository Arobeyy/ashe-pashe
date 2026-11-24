import { FeedSkeleton } from "@/components/feed/FeedSkeleton"

// Renders loading skeleton for user profile page
export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 space-y-6 pb-20 md:pb-12">
        <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs animate-pulse">
          <div className="h-32 sm:h-44 w-full bg-muted" />

          <div className="px-5 sm:px-8 pb-6 sm:pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-10 sm:-mt-12 mb-4">
              <div className="size-20 sm:size-24 rounded-full bg-muted ring-4 ring-background shrink-0" />
              <div className="flex gap-2">
                <div className="h-10 w-28 rounded-xl bg-muted" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="h-6 w-44 rounded-md bg-muted" />
                <div className="h-5 w-16 rounded-full bg-muted" />
              </div>
              <div className="h-4 w-32 rounded bg-muted" />
              <div className="h-12 w-full max-w-lg rounded-lg bg-muted" />
            </div>
          </div>
        </div>

        <div className="space-y-6 animate-pulse">
          <div className="h-10 w-72 rounded-lg bg-muted" />
          <FeedSkeleton count={3} />
        </div>
      </div>
    </div>
  )
}
