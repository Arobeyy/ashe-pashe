import * as React from "react"
import Link from "next/link"
import { Bookmark, Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type SavedEmptyStateProps = {
  lang: string
  dict: Dictionary
}

export function SavedEmptyState({ lang, dict }: SavedEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 p-8 sm:p-12 text-center my-6 max-w-xl mx-auto w-full">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4 shadow-xs">
        <Bookmark className="size-8" />
      </div>

      <h3 className="font-heading text-lg sm:text-xl font-bold text-foreground">
        {dict?.saved?.emptyTitle ?? "No saved listings yet"}
      </h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-md">
        {dict?.saved?.emptySubtitle ??
          "Bookmark accommodations you like while browsing to easily compare and return to them later."}
      </p>

      <div className="mt-6 flex items-center justify-center">
        <Button
          nativeButton={false}
          render={<Link href={`/${lang}`} />}
          className="flex items-center gap-2 h-11 px-5 text-sm font-medium"
        >
          <Compass className="size-4" />
          <span>{dict?.saved?.exploreButton ?? "Explore Feed"}</span>
        </Button>
      </div>
    </div>
  )
}
