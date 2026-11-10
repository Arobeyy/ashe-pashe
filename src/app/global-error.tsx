"use client"

import * as React from "react"
import "./globals.css"
import { AlertTriangle, RotateCcw } from "lucide-react"

type GlobalErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
  retry?: () => void
}

// Catches catastrophic root layout errors and provides emergency fallback UI
export default function GlobalError({ error, reset, retry }: GlobalErrorProps) {
  React.useEffect(() => {
    // Logs fatal global layout errors to console
    console.error("Global Layout Error:", error)
  }, [error])

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry()
    } else {
      reset()
    }
  }

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col items-center justify-center bg-background text-foreground px-4 py-16 font-sans">
        <div className="size-20 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-6 shadow-xs">
          <AlertTriangle className="size-10" />
        </div>

        <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground mb-4">
          Critical Error
        </div>

        <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground text-center">
          Application Failed to Load
        </h1>

        <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md text-center leading-relaxed">
          A critical error prevented the application from rendering. Please reload the page.
        </p>

        {error.digest && (
          <p className="mt-2 text-xs font-mono text-muted-foreground/80">
            Error Digest: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center min-h-11 px-5 gap-2 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors shadow-xs"
          >
            <RotateCcw className="size-4" />
            <span>Try Again</span>
          </button>
        </div>
      </body>
    </html>
  )
}
