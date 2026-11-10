import { redirect } from "next/navigation"
import { getDictionary } from "../dictionaries"
import { getSession } from "@/lib/auth"
import { PostListingContainer } from "@/components/post/PostListingContainer"

type PostPageProps = {
  params: Promise<{ lang: string }>
}

export default async function PostPage({ params }: PostPageProps) {
  const { lang } = await params
  const [session, dict] = await Promise.all([
    getSession(),
    getDictionary(lang),
  ])

  if (!session) {
    redirect(`/${lang}/login?from=/${lang}/post`)
  }

  return <PostListingContainer lang={lang} dict={dict} />
}
