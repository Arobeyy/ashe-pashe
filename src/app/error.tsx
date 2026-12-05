"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

type RootErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
  retry?: () => void
}

// Catches root application errors and renders fallback error recovery UI
export default function RootError({ error, reset, retry }: RootErrorProps) {
  React.useEffect(() => {
    // Logs fatal root errors to console
    console.error("Root Application Error:", error)
  }, [error])

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry()
    } else {
      reset()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 py-16 bg-background text-foreground">
      <div className="size-20 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-6 shadow-xs">
        <AlertTriangle className="size-10" />
      </div>

      <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground mb-4">
        Application Error
      </div>

      <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
        Something went wrong
      </h1>

      <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
        An error occurred in the application. You can attempt to reload the view or return to the main feed.
      </p>

      {error.digest && (
        <p className="mt-2 text-xs font-mono text-muted-foreground/80">
          Error Digest: {error.digest}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={handleRetry} className="min-h-11 px-5 gap-2 font-medium">
          <RotateCcw className="size-4" />
          <span>Try Again</span>
        </Button>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/en" />}
          className="min-h-11 px-5 gap-2 font-medium"
        >
          <Home className="size-4" />
          <span>Go to Home</span>
        </Button>
      </div>
    </div>
  )
}
