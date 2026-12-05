"use client"

import * as React from "react"
import { Bookmark, LayoutGrid, SquareDashedKanban, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ListingCard } from "@/components/feed/ListingCard"
import { SavedEmptyState } from "@/components/saved/SavedEmptyState"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { cn } from "@/lib/utils"
import type { ApiResponse, ListingCard as ListingCardType } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type SavedListingsContainerProps = {
  initialListings: ListingCardType[]
  lang: string
  dict: Dictionary
}

type RemovedListingState = {
  listing: ListingCardType
  index: number
}

export function SavedListingsContainer({
  initialListings,
  lang,
  dict,
}: SavedListingsContainerProps) {
  const [listings, setListings] = React.useState<ListingCardType[]>(initialListings)
  const [viewMode, setViewMode] = React.useState<"grid" | "feed">("grid")
  const [onlyAvailable, setOnlyAvailable] = React.useState(false)
  const [removedListing, setRemovedListing] = React.useState<RemovedListingState | null>(null)
  const [isUndoing, setIsUndoing] = React.useState(false)
  const undoTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)
  const { refetch: refetchUser } = useCurrentUser()

  const availableCount = React.useMemo(
    () => listings.filter((l) => l.availabilityStatus === "AVAILABLE").length,
    [listings],
  )

  const displayedListings = React.useMemo(() => {
    if (!onlyAvailable) return listings
    return listings.filter((l) => l.availabilityStatus === "AVAILABLE")
  }, [listings, onlyAvailable])

  React.useEffect(() => {
    return () => {
      if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current)
    }
  }, [])

  // Removes unsaved card locally with an undo grace period
  const handleSaveToggle = React.useCallback(
    (listingId: string, saved: boolean) => {
      if (!saved) {
        setListings((prev) => {
          const index = prev.findIndex((item) => item.id === listingId)
          if (index === -1) return prev
          const target = prev[index]
          setRemovedListing({ listing: target, index })
          if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current)
          undoTimeoutRef.current = setTimeout(() => {
            setRemovedListing(null)
          }, 6000)
          return prev.filter((item) => item.id !== listingId)
        })
        void refetchUser()
      }
    },
    [refetchUser],
  )

  // Restores previously removed card and re-saves it in the database
  const handleUndo = async () => {
    if (!removedListing || isUndoing) return
    setIsUndoing(true)
    const { listing, index } = removedListing

    try {
      const res = await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id }),
      })
      const json = (await res.json()) as ApiResponse<{ saved: boolean }>

      if (json.success && json.data?.saved) {
        setListings((prev) => {
          const next = [...prev]
          const targetIndex = Math.min(index, next.length)
          next.splice(targetIndex, 0, { ...listing, isSaved: true })
          return next
        })
        setRemovedListing(null)
        void refetchUser()
      }
    } catch (err) {
      console.error("Failed to restore saved listing", err)
    } finally {
      setIsUndoing(false)
    }
  }

  const formatCount = (count: number) => {
    const localizedNumber = count.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")
    if (count === 1) {
      return dict?.saved?.countSingle ?? "1 saved place"
    }
    return (dict?.saved?.count ?? "{count} saved places").replace("{count}", localizedNumber)
  }

  return (
    <div className="flex flex-col flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 pb-20 md:pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {dict?.saved?.title ?? "Saved Listings"}
            </h1>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {formatCount(displayedListings.length)}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {dict?.saved?.subtitle ??
              "Keep track of accommodations and rooms you are interested in"}
          </p>
        </div>

        {listings.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setOnlyAvailable(false)}
                className={cn(
                  "px-3 py-1 rounded-md text-xs font-medium transition-colors",
                  !onlyAvailable
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {dict?.saved?.filterAll ?? "All"}
              </button>
              {availableCount > 0 && availableCount < listings.length && (
                <button
                  type="button"
                  onClick={() => setOnlyAvailable(true)}
                  className={cn(
                    "px-3 py-1 rounded-md text-xs font-medium transition-colors",
                    onlyAvailable
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {dict?.saved?.filterAvailable ?? "Available Only"}
                </button>
              )}
            </div>

            <div className="hidden sm:flex items-center rounded-lg border border-border bg-card p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title={dict?.feed?.viewGrid ?? "Grid View"}
                className={cn(
                  "p-1.5 rounded-md transition-colors",
                  viewMode === "grid"
                    ? "bg-muted text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <LayoutGrid className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("feed")}
                title={dict?.feed?.viewFeed ?? "Feed View"}
                className={cn(
                  "p-1.5 rounded-md transition-colors",
                  viewMode === "feed"
                    ? "bg-muted text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <SquareDashedKanban className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 flex-1">
        {listings.length === 0 ? (
          <SavedEmptyState lang={lang} dict={dict} />
        ) : displayedListings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 p-8 text-center my-6">
            <p className="text-sm text-muted-foreground">
              {dict?.feed?.noListings ?? "No listings found matching the current filter."}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOnlyAvailable(false)}
              className="mt-3 text-xs min-h-11 px-4"
            >
              {dict?.saved?.filterAll ?? "Show all saved"}
            </Button>
          </div>
        ) : (
          <div
            key={`${viewMode}-${onlyAvailable}`}
            className={cn(
              "animate-feature-in",
              viewMode === "feed"
                ? "flex flex-col max-w-3xl mx-auto space-y-6 w-full"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 w-full",
            )}
          >
            {displayedListings.map((listing, idx) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                lang={lang}
                dict={dict}
                viewMode={viewMode}
                enableViewTransition
                isAboveFold={idx < 4}
                onSaveToggle={handleSaveToggle}
              />
            ))}
          </div>
        )}
      </div>

      {removedListing && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-xl border border-border bg-popover px-4 py-3 text-popover-foreground shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Bookmark className="size-4 text-primary shrink-0" />
          <span className="text-xs sm:text-sm font-medium">
            {dict?.saved?.removedNotice ?? "Removed from saved listings"}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={handleUndo}
            disabled={isUndoing}
            className="h-8 px-3 text-xs font-semibold shrink-0"
          >
            <Undo2 className="size-3.5 mr-1" />
            {dict?.saved?.undo ?? "Undo"}
          </Button>
        </div>
      )}
    </div>
  )
}
