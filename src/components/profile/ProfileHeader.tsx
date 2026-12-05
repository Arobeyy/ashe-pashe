import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import {
  MapPin,
  GraduationCap,
  Pencil,
  Calendar,
  ShieldAlert,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MessageHostButton, ShareProfileButton } from "./ProfileActions"
import type { UserPublic } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type ProfileHeaderProps = {
  user: UserPublic
  isOwner: boolean
  currentUserId?: string
  lang: string
  dict: Dictionary
}

export function ProfileHeader({
  user,
  isOwner,
  currentUserId,
  lang,
  dict,
}: ProfileHeaderProps) {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const formattedDate = new Date(user.createdAt).toLocaleDateString(
    lang === "bn" ? "bn-BD" : "en-US",
    {
      month: "short",
      year: "numeric",
    },
  )

  return (
    <div className="relative rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
      {/* Cover Banner */}
      <div className="relative h-44 sm:h-56 md:h-64 w-full bg-linear-to-r from-muted via-secondary to-accent overflow-hidden">
        {user.coverUrl ? (
          <Image
            src={user.coverUrl}
            alt={`${user.name} cover`}
            fill
            priority
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-30 select-none">
            <svg
              className="w-full h-full text-muted-foreground/30"
              viewBox="0 0 1200 300"
              preserveAspectRatio="none"
              fill="currentColor"
            >
              <path d="M0,240 C150,180 350,280 500,220 C650,160 850,240 1000,190 C1100,150 1180,180 1200,170 L1200,300 L0,300 Z" />
              <circle cx="850" cy="80" r="36" />
            </svg>
          </div>
        )}
      </div>

      {/* Main Header Content */}
      <div className="px-4 sm:px-6 md:px-8 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 -mt-16 sm:-mt-20 md:-mt-22 relative z-10">
          {/* Avatar and Essential Details */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <Avatar className="size-28 sm:size-32 md:size-36 rounded-full border-4 border-card shadow-md bg-muted ring-1 ring-border shrink-0">
              {user.avatarUrl ? (
                <AvatarImage src={user.avatarUrl} alt={user.name} className="object-cover" />
              ) : null}
              <AvatarFallback className="text-3xl sm:text-4xl font-bold font-heading bg-secondary text-secondary-foreground">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1 pt-2 sm:pt-0 sm:pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground tracking-tight">
                  {user.name}
                </h1>
                {user.role === "ADMIN" && (
                  <Badge variant="default" className="text-xs">
                    Admin
                  </Badge>
                )}
                {user.occupation && (
                  <Badge variant="secondary" className="text-xs font-medium">
                    {user.occupation}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-muted-foreground">
                {user.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary shrink-0" />
                    <span>{user.location}</span>
                  </span>
                )}
                {user.education && (
                  <span className="flex items-center gap-1">
                    <GraduationCap className="size-3.5 text-muted-foreground shrink-0" />
                    <span>{user.education}</span>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                  <span>
                    {dict.profile?.about?.joined ?? "Joined"} {formattedDate}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2 md:pt-0 md:pb-1 shrink-0">
            {isOwner ? (
              <>
                {user.role === "ADMIN" && (
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <Link
                        href={`/${lang}/admin`}
                        className="gap-2 h-10 px-4 min-h-11 inline-flex items-center"
                      />
                    }
                  >
                    <ShieldAlert className="size-4 text-primary" />
                    <span>{dict.admin?.title ?? "Admin"}</span>
                  </Button>
                )}
                <Button
                  nativeButton={false}
                  render={
                    <Link
                      href={`/${lang}/profile/edit`}
                      className="gap-2 h-10 px-4 min-h-11 inline-flex items-center"
                    />
                  }
                >
                  <Pencil className="size-4" />
                  <span>{dict.profile?.editProfile ?? "Edit Profile"}</span>
                </Button>
              </>
            ) : (
              <>
                <MessageHostButton
                  recipientId={user.id}
                  currentUserId={currentUserId}
                  lang={lang}
                  dict={dict}
                />
                <ShareProfileButton lang={lang} dict={dict} />
              </>
            )}
          </div>
        </div>

        {/* Bio Snippet if provided */}
        {user.bio && (
          <p className="mt-4 text-sm text-muted-foreground line-clamp-2 max-w-3xl leading-relaxed">
            {user.bio}
          </p>
        )}
      </div>
    </div>
  )
}
