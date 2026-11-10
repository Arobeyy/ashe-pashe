"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { MessageCircle, Share2, Check, Loader2, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type MessageHostButtonProps = {
  recipientId: string
  currentUserId?: string
  lang: string
  dict: Dictionary
}

export function MessageHostButton({
  recipientId,
  currentUserId,
  lang,
  dict,
}: MessageHostButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)

  const handleMessage = async () => {
    if (!currentUserId) {
      router.push(`/${lang}/login?from=${encodeURIComponent(window.location.pathname)}`)
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId }),
      })
      const data = await res.json()
      if (data.success && data.data?.conversationId) {
        router.push(`/${lang}/messages/${data.data.conversationId}`)
      }
    } catch {
      // Ignore background conversation creation errors
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      type="button"
      onClick={handleMessage}
      disabled={loading}
      className="gap-2 h-10 px-4 min-h-11"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <MessageCircle className="size-4" />
      )}
      <span>{dict.profile?.messageHost ?? "Message Host"}</span>
    </Button>
  )
}

type ShareProfileButtonProps = {
  lang: string
  dict: Dictionary
}

export function ShareProfileButton({ dict }: ShareProfileButtonProps) {
  const [copied, setCopied] = React.useState(false)

  const handleShare = async () => {
    if (typeof window === "undefined") return
    try {
      if (navigator.share) {
        await navigator.share({
          title: document.title,
          url: window.location.href,
        })
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      try {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {
        // Silently catch clipboard failures
      }
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleShare}
      className="gap-2 h-10 px-4 min-h-11"
    >
      {copied ? (
        <Check className="size-4 text-primary" />
      ) : (
        <Share2 className="size-4" />
      )}
      <span>
        {copied
          ? (dict.profile?.linkCopied ?? "Copied!")
          : (dict.profile?.shareProfile ?? "Share")}
      </span>
    </Button>
  )
}

export function CopyPhoneButton({ phone }: { phone: string }) {
  const [copied, setCopied] = React.useState(false)

  const copy = () => {
    navigator.clipboard.writeText(phone)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex size-6 items-center justify-center rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
      title="Copy phone"
      aria-label="Copy phone number"
    >
      {copied ? <Check className="size-3 text-primary" /> : <Copy className="size-3" />}
    </button>
  )
}
