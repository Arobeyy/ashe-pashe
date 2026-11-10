import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"

type ProfileIndexProps = {
  params: Promise<{ lang: string }>
}

export default async function ProfileIndexPage({ params }: ProfileIndexProps) {
  const { lang } = await params
  const session = await getSession()

  // Redirect authenticated user to their profile or anonymous user to login
  if (session?.userId) {
    redirect(`/${lang}/profile/${session.userId}`)
  }

  redirect(`/${lang}/login?from=/${lang}/profile`)
}
