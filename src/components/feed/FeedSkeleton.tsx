import * as React from "react"
import { cn } from "@/lib/utils"

type FeedSkeletonProps = {
  count?: number
  viewMode?: "grid" | "feed"
  compact?: boolean
}

export function FeedSkeleton({ count = 6, viewMode = "grid", compact = false }: FeedSkeletonProps) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading listings"
      className={cn(
        viewMode === "feed"
          ? "flex flex-col max-w-3xl mx-auto space-y-6 w-full"
          : cn("w-full", compact ? "listing-grid-compact gap-4" : "listing-grid gap-6"),
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-xl border border-border bg-card p-0 overflow-hidden shadow-xs"
        >
          <div className="flex items-center justify-between p-3 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-full skeleton-shimmer shrink-0" />
              <div className="space-y-1.5">
                <div className="h-3 w-24 rounded skeleton-shimmer" />
                <div className="h-2.5 w-16 rounded skeleton-shimmer" />
              </div>
            </div>
            <div className="h-5 w-16 rounded-full skeleton-shimmer" />
          </div>

          <div className="aspect-video w-full skeleton-shimmer" />

          <div className="flex flex-col p-4 space-y-3">
            <div className="space-y-2">
              <div className="h-4 w-4/5 rounded skeleton-shimmer" />
              <div className="h-3.5 w-1/2 rounded skeleton-shimmer" />
            </div>

            <div className="flex gap-2">
              <div className="h-4 w-20 rounded skeleton-shimmer" />
              <div className="h-4 w-16 rounded skeleton-shimmer" />
            </div>

            <div className="flex gap-1.5 pt-1">
              <div className="h-5 w-14 rounded-full skeleton-shimmer" />
              <div className="h-5 w-16 rounded-full skeleton-shimmer" />
              <div className="h-5 w-24 rounded-full skeleton-shimmer" />
            </div>

            <div className="h-10 w-full rounded-lg skeleton-shimmer" />

            <div className="pt-2 flex items-center justify-between border-t border-border/50">
              <div className="h-3.5 w-20 rounded skeleton-shimmer" />
              <div className="flex gap-2">
                <div className="size-7 rounded skeleton-shimmer" />
                <div className="size-7 rounded skeleton-shimmer" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
