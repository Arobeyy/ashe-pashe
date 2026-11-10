import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getDictionary } from "../dictionaries"
import { getSession } from "@/lib/auth"
import { PostListingContainer } from "@/components/post/PostListingContainer"

type PostPageProps = {
  params: Promise<{ lang: string }>
}

// Generates localized metadata for accommodation posting form
export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  const appName = dict.common?.appName ?? "Ashepashe"
  const postTitle = dict.post?.pageTitle ?? "Post an Accommodation"
  return {
    title: `${postTitle} | ${appName}`,
    description:
      dict.post?.pageSubtitle ??
      "Find flatmates, roommates, or tenants easily near your campus or workplace",
  }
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
