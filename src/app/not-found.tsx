import "./globals.css"
import Link from "next/link"
import { Compass, Home, Search } from "lucide-react"

// Renders fallback 404 page for unmatched routes outside language prefix
export default function RootNotFound() {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col items-center justify-center bg-background text-foreground px-4 py-16 font-sans">
        <div className="size-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 shadow-xs">
          <Compass className="size-10" />
        </div>

        <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground mb-4">
          Error 404
        </div>

        <h1 className="text-2xl sm:text-4xl font-heading font-bold tracking-tight text-foreground text-center">
          Page Not Found
        </h1>

        <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md text-center leading-relaxed">
          The page you requested could not be found. Please check the URL or select your language to continue.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/en"
            className="inline-flex items-center justify-center min-h-11 px-5 gap-2 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors shadow-xs"
          >
            <Home className="size-4" />
            <span>Home (English)</span>
          </Link>

          <Link
            href="/bn"
            className="inline-flex items-center justify-center min-h-11 px-5 gap-2 rounded-xl border border-border bg-card text-foreground font-medium text-sm hover:bg-muted transition-colors"
          >
            <Search className="size-4" />
            <span>হোম (বাংলা)</span>
          </Link>
        </div>
      </body>
    </html>
  )
}
