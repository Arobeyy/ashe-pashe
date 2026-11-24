import { Suspense } from "react"
import type { Metadata } from "next"
import { getDictionary } from "./dictionaries"
import { getListings } from "@/lib/listings"
import { getSession } from "@/lib/auth"
import { FeedContainer } from "@/components/feed/FeedContainer"
import { FeedSkeleton } from "@/components/feed/FeedSkeleton"

type HomePageProps = {
  params: Promise<{ lang: string }>
}

// Generates dynamic page metadata with localized title and tagline
export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  const appName = dict.common?.appName ?? "Ashepashe"
  const tagline = dict.common?.tagline ?? "Student accommodation & roommate finder"
  return {
    title: `${appName} — ${tagline}`,
    description: dict.feed?.searchPrompt ?? tagline,
  }
}

async function FeedContent({ lang }: { lang: string }) {
  const [dict, session] = await Promise.all([
    getDictionary(lang),
    getSession(),
  ])

  // Fetches initial listings page via direct DB call in Server Component
  const result = await getListings({
    sort: "newest",
    page: 1,
    limit: 12,
    currentUserId: session?.userId,
  })

  return (
    <FeedContainer
      initialListings={result.listings}
      initialTotal={result.total}
      initialHasMore={result.hasMore}
      lang={lang}
      dict={dict}
    />
  )
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params

  return (
    <div className="flex flex-col flex-1 bg-background font-sans">
      <Suspense
        fallback={
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-8">
            <FeedSkeleton />
          </div>
        }
      >
        <FeedContent lang={lang} />
      </Suspense>
    </div>
  )
}
