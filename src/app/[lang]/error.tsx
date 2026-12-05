"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AlertTriangle, Home, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

type ErrorProps = {
  error: Error & { digest?: string }
  reset: () => void
  retry?: () => void
}

// Catches unhandled errors within language segment and displays localized recovery UI
export default function ErrorBoundary({ error, reset, retry }: ErrorProps) {
  const pathname = usePathname()
  const isBn = pathname?.startsWith("/bn")
  const lang = isBn ? "bn" : "en"

  React.useEffect(() => {
    // Logs error digest to client console for telemetry and debugging
    console.error("Language Segment Error:", error)
  }, [error])

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry()
    } else {
      reset()
    }
  }

  return (
    <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="size-20 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mb-6 shadow-xs">
        <AlertTriangle className="size-10" />
      </div>

      <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground mb-4">
        {isBn ? "সিস্টেম ত্রুটি" : "Unexpected Error"}
      </div>

      <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-foreground">
        {isBn ? "কিছু ভুল হয়েছে" : "Something Went Wrong"}
      </h1>

      <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
        {isBn
          ? "একটি অপ্রত্যাশিত সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন অথবা হোমে ফিরে যান।"
          : "An unexpected error occurred while processing your request. Please try again or return to the home page."}
      </p>

      {error.digest && (
        <p className="mt-2 text-xs font-mono text-muted-foreground/80">
          ID: {error.digest}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={handleRetry} className="min-h-11 px-5 gap-2 font-medium">
          <RotateCcw className="size-4" />
          <span>{isBn ? "পুনরায় চেষ্টা করুন" : "Try Again"}</span>
        </Button>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/${lang}`} />}
          className="min-h-11 px-5 gap-2 font-medium"
        >
          <Home className="size-4" />
          <span>{isBn ? "হোমে ফিরে যান" : "Return to Home"}</span>
        </Button>
      </div>
    </div>
  )
}
