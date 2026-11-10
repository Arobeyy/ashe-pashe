import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getDictionary } from "../dictionaries"
import { getSession } from "@/lib/auth"
import { getUserConversations } from "@/lib/conversations"
import { MessagesInbox } from "@/components/messages/MessagesInbox"

// Generates localized metadata for messaging inbox
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  const appName = dict.common?.appName ?? "Ashepashe"
  const messagesTitle = dict.messages?.title ?? "Messages"
  return {
    title: `${messagesTitle} | ${appName}`,
    description:
      dict.messages?.noConversationsDesc ??
      "Chat and connect with roommates and property owners",
  }
}

export default async function MessagesPage({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const [session, dict] = await Promise.all([
    getSession(),
    getDictionary(lang),
  ])

  if (!session) {
    redirect(`/${lang}/login?from=${encodeURIComponent(`/${lang}/messages`)}`)
  }

  const initialConversations = await getUserConversations(session.userId)

  return (
    <MessagesInbox
      initialConversations={initialConversations}
      currentUserId={session.userId}
      lang={lang}
      dict={dict}
    />
  )
}
