"use client"

import * as React from "react"
import Link from "next/link"
import {
  User,
  Home,
  Bookmark,
  MapPin,
  Phone,
  Briefcase,
  GraduationCap,
  Mail,
  Calendar,
  Sparkles,
  Lock,
  Pencil,
  ArrowRight,
  PlusCircle,
  Compass,
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ListingCard } from "@/components/feed/ListingCard"
import { CopyPhoneButton } from "./ProfileActions"
import { cn } from "@/lib/utils"
import type { ListingCard as ListingCardType, UserPublic } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type ProfileTabsProps = {
  user: UserPublic
  listings: ListingCardType[]
  savedListings?: ListingCardType[]
  isOwner: boolean
  lang: string
  dict: Dictionary
}

export function ProfileTabs({
  user,
  listings,
  savedListings = [],
  isOwner,
  lang,
  dict,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] = React.useState<string>("overview")

  const formattedDate = new Date(user.createdAt).toLocaleDateString(
    lang === "bn" ? "bn-BD" : "en-US",
    {
      month: "long",
      year: "numeric",
    },
  )

  const hasPhone = Boolean(user.phone)

  return (
    <div className="w-full space-y-6">
      <Tabs
        value={activeTab}
        onValueChange={(val: string) => setActiveTab(val)}
        className="w-full"
      >
        {/* Navigation Tabs Bar */}
        <div className="border-b border-border bg-card/60 rounded-xl p-1.5 backdrop-blur-xs">
          <TabsList className="flex w-full items-center justify-start gap-1 sm:gap-2 h-auto bg-transparent p-0 overflow-x-auto">
            <TabsTrigger
              value="overview"
              className={cn(
                "flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all min-h-11",
                activeTab === "overview"
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <User className="size-4 shrink-0" />
              <span>{dict.profile?.tabs?.overview ?? "Overview"}</span>
            </TabsTrigger>

            <TabsTrigger
              value="listings"
              className={cn(
                "flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all min-h-11",
                activeTab === "listings"
                  ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Home className="size-4 shrink-0" />
              <span>{dict.profile?.tabs?.listings ?? "Listings"}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-semibold",
                  activeTab === "listings"
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {listings.length}
              </span>
            </TabsTrigger>

            {isOwner && (
              <TabsTrigger
                value="saved"
                className={cn(
                  "flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all min-h-11",
                  activeTab === "saved"
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Bookmark className="size-4 shrink-0" />
                <span>{dict.profile?.tabs?.saved ?? "Saved"}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-semibold",
                    activeTab === "saved"
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {savedListings.length}
                </span>
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        {/* Overview Tab Content */}
        <TabsContent value="overview" className="space-y-6 pt-4 animate-feature-in">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* About Card: spans 2 columns on desktop */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <User className="size-4" />
                    </div>
                    <h2 className="text-base sm:text-lg font-heading font-semibold text-foreground">
                      {dict.profile?.about?.title ?? "About Me"}
                    </h2>
                  </div>
                  {isOwner && (
                    <Link
                      href={`/${lang}/profile/edit`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline min-h-11 py-2 px-1"
                    >
                      <Pencil className="size-3.5" />
                      <span>{dict.profile?.editProfile ?? "Edit"}</span>
                    </Link>
                  )}
                </div>

                {/* Bio paragraph */}
                <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {user.bio || (
                    <span className="text-muted-foreground italic">
                      {dict.profile?.about?.noBio ?? "No bio written yet."}
                    </span>
                  )}
                </div>

                {/* Details attributes grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
                  <div className="flex items-start gap-3">
                    <MapPin className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">
                        {dict.profile?.about?.location ?? "Location"}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {user.location || (dict.profile?.about?.notSpecified ?? "Not specified")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">
                        {dict.profile?.about?.phone ?? "Phone"}
                      </span>
                      {hasPhone ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium text-foreground">
                            {user.phone}
                          </span>
                          <CopyPhoneButton phone={user.phone!} />
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Lock className="size-3 text-muted-foreground" />
                          <span>
                            {dict.profile?.about?.phoneHidden ?? "Visible to verified users only"}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Briefcase className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">
                        {dict.profile?.about?.occupation ?? "Occupation"}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {user.occupation || (dict.profile?.about?.notSpecified ?? "Not specified")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <GraduationCap className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">
                        {dict.profile?.about?.education ?? "Education"}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {user.education || (dict.profile?.about?.notSpecified ?? "Not specified")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">
                        {dict.profile?.about?.email ?? "Email"}
                      </span>
                      <span className="text-sm font-medium text-foreground truncate max-w-56">
                        {user.email}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="size-4 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground">
                        {dict.profile?.about?.joined ?? "Member Since"}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {formattedDate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Interests Chips */}
                <div className="pt-4 border-t border-border/60 space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {dict.profile?.about?.interests ?? "Interests & Hobbies"}
                    </h3>
                  </div>
                  {user.interests && user.interests.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {user.interests.map((interest) => (
                        <Badge
                          key={interest}
                          variant="secondary"
                          className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-foreground hover:bg-muted/80"
                        >
                          #{interest}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      {dict.profile?.about?.noInterests ?? "No interests selected yet."}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Side column: Quick Stats and Activity summary */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
                <h3 className="text-sm font-heading font-semibold text-foreground">
                  Activity Overview
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex items-center gap-2.5">
                      <Home className="size-4 text-primary" />
                      <span className="text-xs font-medium text-foreground">Accommodations</span>
                    </div>
                    <span className="text-sm font-bold text-foreground">
                      {user._count?.listings ?? listings.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/50 border border-border/50">
                    <div className="flex items-center gap-2.5">
                      <Bookmark className="size-4 text-muted-foreground" />
                      <span className="text-xs font-medium text-foreground">Saved Listings</span>
                    </div>
                    <span className="text-sm font-bold text-foreground">
                      {user._count?.savedListings ?? savedListings.length}
                    </span>
                  </div>
                </div>

                {isOwner && (
                  <Button
                    variant="outline"
                    nativeButton={false}
                    className="w-full justify-between text-xs min-h-11"
                    render={
                      <Link href={`/${lang}/post`}>
                        <span className="flex items-center gap-2">
                          <PlusCircle className="size-4 text-primary" />
                          <span>{dict.profile?.listings?.postListingCTA ?? "Post a Listing"}</span>
                        </span>
                        <ArrowRight className="size-3.5" />
                      </Link>
                    }
                  />
                )}
              </div>
            </div>
          </div>

          {/* Active Accommodations Preview in Overview */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-heading font-semibold text-foreground">
                  {dict.profile?.listings?.activeListings ?? "Active Listings"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {listings.length}{" "}
                  {listings.length === 1 ? "accommodation listed" : "accommodations listed"}
                </p>
              </div>
              {listings.length > 2 && (
                <Button
                  variant="ghost"
                  onClick={() => setActiveTab("listings")}
                  className="text-xs font-medium text-primary gap-1 min-h-11"
                >
                  <span>View All</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              )}
            </div>

            {listings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {listings.slice(0, 3).map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    lang={lang}
                    dict={dict}
                    viewMode="grid"
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 rounded-2xl border border-dashed border-border bg-card/50 text-center space-y-3">
                <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                  <Home className="size-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-foreground">
                    {dict.profile?.listings?.emptyTitle ?? "No listings yet"}
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    {isOwner
                      ? (dict.profile?.listings?.ownerEmptyDesc ??
                        "You haven't posted any accommodations yet.")
                      : (dict.profile?.listings?.emptyDesc ??
                        "This user hasn't posted any accommodations yet.")}
                  </p>
                </div>
                {isOwner && (
                  <Button
                    nativeButton={false}
                    render={
                      <Link
                        href={`/${lang}/post`}
                        className="gap-2 text-xs min-h-11 inline-flex items-center"
                      />
                    }
                  >
                    <PlusCircle className="size-4" />
                    <span>{dict.profile?.listings?.postListingCTA ?? "Post a Listing"}</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Listings Tab Content */}
        <TabsContent value="listings" className="space-y-4 pt-4 animate-feature-in">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-heading font-semibold text-foreground">
              {dict.profile?.listings?.title ?? "Accommodations"} ({listings.length})
            </h2>
            {isOwner && (
              <Button
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    href={`/${lang}/post`}
                    className="gap-1.5 text-xs min-h-11 inline-flex items-center"
                  />
                }
              >
                <PlusCircle className="size-3.5" />
                <span>{dict.profile?.listings?.postListingCTA ?? "Post Listing"}</span>
              </Button>
            )}
          </div>

          {listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  lang={lang}
                  dict={dict}
                  viewMode="grid"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 rounded-2xl border border-dashed border-border bg-card text-center space-y-4">
              <div className="size-14 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <Home className="size-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-foreground">
                  {dict.profile?.listings?.emptyTitle ?? "No listings yet"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {isOwner
                    ? (dict.profile?.listings?.ownerEmptyDesc ??
                      "You haven't posted any accommodations yet.")
                    : (dict.profile?.listings?.emptyDesc ??
                      "This user hasn't posted any accommodations yet.")}
                </p>
              </div>
              {isOwner && (
                <Button
                  render={
                    <Link
                      href={`/${lang}/post`}
                      className="gap-2 min-h-11 inline-flex items-center"
                    />
                  }
                >
                  <PlusCircle className="size-4" />
                  <span>{dict.profile?.listings?.postListingCTA ?? "Post a Listing"}</span>
                </Button>
              )}
            </div>
          )}
        </TabsContent>

        {/* Saved Listings Tab Content (Owner only) */}
        {isOwner && (
          <TabsContent value="saved" className="space-y-4 pt-4 animate-feature-in">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-heading font-semibold text-foreground">
                {dict.profile?.saved?.title ?? "Saved Listings"} ({savedListings.length})
              </h2>
            </div>

            {savedListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                {savedListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    lang={lang}
                    dict={dict}
                    viewMode="grid"
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 rounded-2xl border border-dashed border-border bg-card text-center space-y-4">
                <div className="size-14 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                  <Bookmark className="size-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-foreground">
                    {dict.profile?.saved?.emptyTitle ?? "No saved listings"}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    {dict.profile?.saved?.emptyDesc ??
                      "You haven't bookmarked any accommodations yet."}
                  </p>
                </div>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link
                      href={`/${lang}`}
                      className="gap-2 min-h-11 inline-flex items-center"
                    />
                  }
                >
                  <Compass className="size-4" />
                  <span>{dict.profile?.saved?.exploreCTA ?? "Explore Feed"}</span>
                </Button>
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}
