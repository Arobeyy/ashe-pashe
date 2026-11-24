import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getDictionary } from "../../dictionaries"
import { getSession } from "@/lib/auth"
import { getUserProfile } from "@/lib/users"
import { ProfileEditForm } from "@/components/profile/ProfileEditForm"

type EditProfilePageProps = {
  params: Promise<{ lang: string }>
}

export async function generateMetadata({ params }: EditProfilePageProps): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  return {
    title: `${dict.profile?.edit?.title ?? "Edit Profile"} | ${dict.common?.appName ?? "Ashepashe"}`,
    description: dict.profile?.edit?.subtitle ?? "Update your user profile and housing preferences",
  }
}

export default async function EditProfilePage({ params }: EditProfilePageProps) {
  const { lang } = await params
  const session = await getSession()

  // Protected route: require active authentication session
  if (!session) {
    redirect(`/${lang}/login?from=/${lang}/profile/edit`)
  }

  const [dict, user] = await Promise.all([
    getDictionary(lang),
    getUserProfile(session.userId, session.userId),
  ])

  if (!user) {
    redirect(`/${lang}/login`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 md:py-8 pb-24 md:pb-12">
        <ProfileEditForm user={user} lang={lang} dict={dict} />
      </div>
    </div>
  )
}
