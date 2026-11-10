import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getDictionary } from "../dictionaries"
import { getSession } from "@/lib/auth"
import { getSavedListings } from "@/lib/saved"
import { SavedListingsContainer } from "@/components/saved/SavedListingsContainer"

type SavedPageProps = {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: SavedPageProps): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  return {
    title: `${dict?.saved?.title ?? "Saved Listings"} | ${dict?.common?.appName ?? "Ashepashe"}`,
    description: dict?.saved?.subtitle ?? "View your bookmarked accommodations",
  }
}

export default async function SavedPage({ params }: SavedPageProps) {
  const { lang } = await params
  const [session, dict] = await Promise.all([
    getSession(),
    getDictionary(lang),
  ])

  if (!session) {
    redirect(`/${lang}/login?from=/${lang}/saved`)
  }

  const savedListings = await getSavedListings(session.userId)

  return (
    <SavedListingsContainer
      initialListings={savedListings}
      lang={lang}
      dict={dict}
    />
  )
}
