import { Suspense, ViewTransition } from "react"
import type { Metadata } from "next"
import { getDictionary } from "./dictionaries"
import { getListings } from "@/lib/listings"
import { getSession } from "@/lib/auth"
import { FeedContainer } from "@/components/feed/FeedContainer"
import FeedLoading from "./loading"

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
          <ViewTransition exit="slide-down" default="none">
            <FeedLoading />
          </ViewTransition>
        }
      >
        <ViewTransition enter="slide-up" default="none">
          <FeedContent lang={lang} />
        </ViewTransition>
      </Suspense>
    </div>
  )
}
