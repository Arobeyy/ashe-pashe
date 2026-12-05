"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/common/Logo"

// Renders localized 404 page for unmatched routes inside language segment
export default function NotFound() {
  const pathname = usePathname()
  const isBn = pathname?.startsWith("/bn")
  const lang = isBn ? "bn" : "en"

  return (
    <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="mb-6">
        <Logo variant="icon" className="size-16" />
      </div>

      <div className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground mb-4">
        {isBn ? "ত্রুটি ৪০৪" : "Error 404"}
      </div>

      <h1 className="text-2xl sm:text-4xl font-heading font-bold tracking-tight text-foreground">
        {isBn ? "পাতাটি খুঁজে পাওয়া যায়নি" : "Page Not Found"}
      </h1>

      <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed">
        {isBn
          ? "আপনি যে পৃষ্ঠাটি খুঁজছেন তা মুছে ফেলা হয়েছে, নাম পরিবর্তন করা হয়েছে অথবা সাময়িকভাবে অনুপলব্ধ।"
          : "The accommodation, profile, or page you are looking for might have been removed, had its name changed, or is temporarily unavailable."}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button
          nativeButton={false}
          render={<Link href={`/${lang}`} />}
          className="min-h-11 px-5 gap-2 font-medium"
        >
          <Home className="size-4" />
          <span>{isBn ? "হোমে ফিরে যান" : "Return to Home"}</span>
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/${lang}/search`} />}
          className="min-h-11 px-5 gap-2 font-medium"
        >
          <Search className="size-4" />
          <span>{isBn ? "বাসস্থান খুঁজুন" : "Search Listings"}</span>
        </Button>
      </div>
    </div>
  )
}
