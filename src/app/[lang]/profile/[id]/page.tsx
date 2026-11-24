import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getDictionary } from "../../dictionaries"
import { getSession } from "@/lib/auth"
import { getUserProfile, getUserListings } from "@/lib/users"
import { getSavedListings } from "@/lib/saved"
import { ProfileHeader } from "@/components/profile/ProfileHeader"
import { ProfileTabs } from "@/components/profile/ProfileTabs"

type ProfilePageProps = {
  params: Promise<{ lang: string; id: string }>
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { lang, id } = await params
  const [user, dict] = await Promise.all([
    getUserProfile(id),
    getDictionary(lang),
  ])

  if (!user) {
    return {
      title: `User Not Found | ${dict.common?.appName ?? "Ashepashe"}`,
    }
  }

  return {
    title: `${user.name} | ${dict.common?.appName ?? "Ashepashe"}`,
    description: user.bio || `${user.name}'s housing profile on Ashepashe`,
  }
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { lang, id } = await params
  const [session, dict] = await Promise.all([
    getSession(),
    getDictionary(lang),
  ])

  const user = await getUserProfile(id, session?.userId)
  if (!user) {
    notFound()
  }

  const isOwner = session?.userId === id
  const [listings, savedListings] = await Promise.all([
    getUserListings(id, session?.userId),
    isOwner ? getSavedListings(session.userId) : Promise.resolve([]),
  ])

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 space-y-6 pb-20 md:pb-12">
        <ProfileHeader
          user={user}
          isOwner={isOwner}
          currentUserId={session?.userId}
          lang={lang}
          dict={dict}
        />

        <ProfileTabs
          user={user}
          listings={listings}
          savedListings={savedListings}
          isOwner={isOwner}
          lang={lang}
          dict={dict}
        />
      </div>
    </div>
  )
}
