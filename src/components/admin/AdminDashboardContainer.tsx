"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  AlertTriangle,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  Home,
  Layers,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import type {
  AdminListingItem,
  AdminStats,
  ModerationStatus,
  ReportItem,
  ReportReason,
  ReportStatus,
} from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type AdminDashboardContainerProps = {
  stats: AdminStats
  initialReports: ReportItem[]
  initialReportsTotal: number
  initialListings: AdminListingItem[]
  initialListingsTotal: number
  lang: string
  dict: Dictionary
}

type TabKey = "reports" | "listings"
type ReportFilterKey = "OPEN" | "RESOLVED" | "DISMISSED" | "ALL"
type ListingFilterKey = "ALL" | "PENDING" | "APPROVED" | "REJECTED"

// Format date into human-readable representation according to locale
function formatDateTime(isoString: string, lang: string): string {
  try {
    return new Date(isoString).toLocaleString(
      lang === "bn" ? "bn-BD" : "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      },
    )
  } catch {
    return isoString
  }
}

// Maps report reason to badge variant
function getReasonBadgeVariant(
  reason: ReportReason,
): "destructive" | "secondary" | "outline" {
  if (reason === "SCAM" || reason === "INAPPROPRIATE") {
    return "destructive"
  }
  if (reason === "INACCURATE" || reason === "DUPLICATE") {
    return "secondary"
  }
  return "outline"
}

// Main admin dashboard container component handling reports and listing moderation
export function AdminDashboardContainer({
  stats: initialStats,
  initialReports,
  initialListings,
  lang,
  dict,
}: AdminDashboardContainerProps) {
  const [stats, setStats] = React.useState<AdminStats>(initialStats)
  const [activeTab, setActiveTab] = React.useState<TabKey>("reports")

  // Reports state
  const [reportFilter, setReportFilter] = React.useState<ReportFilterKey>("OPEN")
  const [reports, setReports] = React.useState<ReportItem[]>(initialReports)
  const [isReportsLoading, setIsReportsLoading] = React.useState<boolean>(false)
  const [reportActionId, setReportActionId] = React.useState<string | null>(null)

  // Listings state
  const [listingFilter, setListingFilter] = React.useState<ListingFilterKey>("ALL")
  const [searchQuery, setSearchQuery] = React.useState<string>("")
  const [listings, setListings] = React.useState<AdminListingItem[]>(initialListings)
  const [isListingsLoading, setIsListingsLoading] = React.useState<boolean>(false)
  const [listingActionId, setListingActionId] = React.useState<string | null>(null)

  // Fetches reports when filter changes
  const fetchReports = React.useCallback(async (filter: ReportFilterKey) => {
    setIsReportsLoading(true)
    try {
      const url = `/api/reports?status=${filter}&limit=50`
      const res = await fetch(url)
      const json = await res.json()
      if (json.success && Array.isArray(json.data)) {
        setReports(json.data as ReportItem[])
      }
    } catch {
      // Keeps existing list if request fails
    } finally {
      setIsReportsLoading(false)
    }
  }, [])

  // Refetches reports on report filter change
  const handleReportFilterChange = (filter: ReportFilterKey) => {
    setReportFilter(filter)
    void fetchReports(filter)
  }

  // Resolves or dismisses a report via PATCH request
  const handleReportAction = async (id: string, newStatus: ReportStatus) => {
    setReportActionId(id)
    try {
      const res = await fetch(`/api/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      const json = await res.json()
      if (json.success && json.data) {
        const updated = json.data as ReportItem
        setReports((prev) =>
          prev.map((item) => (item.id === id ? updated : item)),
        )
        if (newStatus === "RESOLVED" || newStatus === "DISMISSED") {
          setStats((prev) => ({
            ...prev,
            openReportsCount: Math.max(0, prev.openReportsCount - 1),
          }))
        }
      }
    } catch {
      // Retains existing state on error
    } finally {
      setReportActionId(null)
    }
  }

  // Fetches listings matching moderation status and search term
  const fetchListings = React.useCallback(
    async (status: ListingFilterKey, search: string) => {
      setIsListingsLoading(true)
      try {
        const params = new URLSearchParams()
        if (status !== "ALL") params.set("moderationStatus", status)
        if (search.trim()) params.set("search", search.trim())
        params.set("limit", "50")

        const res = await fetch(`/api/admin/listings?${params.toString()}`)
        const json = await res.json()
        if (json.success && Array.isArray(json.data)) {
          setListings(json.data as AdminListingItem[])
        }
      } catch {
        // Keeps existing listings on failure
      } finally {
        setIsListingsLoading(false)
      }
    },
    [],
  )

  const listingFilterRef = React.useRef<ListingFilterKey>("ALL")
  const prevSearchRef = React.useRef<string>("")

  // Debounces search query input and refetches matching listings
  React.useEffect(() => {
    if (searchQuery === prevSearchRef.current) return
    prevSearchRef.current = searchQuery
    const timer = setTimeout(() => {
      void fetchListings(listingFilterRef.current, searchQuery)
    }, 350)
    return () => clearTimeout(timer)
  }, [searchQuery, fetchListings])

  // Refetches listings when filter chip changes
  const handleListingFilterChange = (nextFilter: ListingFilterKey) => {
    listingFilterRef.current = nextFilter
    setListingFilter(nextFilter)
    void fetchListings(nextFilter, searchQuery)
  }

  // Updates moderation review status for an accommodation listing
  const handleModerationAction = async (
    id: string,
    nextStatus: ModerationStatus,
  ) => {
    setListingActionId(id)
    try {
      const res = await fetch(`/api/admin/listings/${id}/moderation`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationStatus: nextStatus }),
      })
      const json = await res.json()
      if (json.success && json.data) {
        const updated = json.data as AdminListingItem
        const prevItem = listings.find((item) => item.id === id)
        const wasPending = prevItem?.moderationStatus === "PENDING"
        const isNowPending = nextStatus === "PENDING"

        setListings((prev) =>
          prev.map((item) => (item.id === id ? updated : item)),
        )

        setStats((prev) => {
          let delta = 0
          if (wasPending && !isNowPending) delta = -1
          if (!wasPending && isNowPending) delta = 1
          return {
            ...prev,
            pendingListingsCount: Math.max(0, prev.pendingListingsCount + delta),
          }
        })
      }
    } catch {
      // Retains state on error
    } finally {
      setListingActionId(null)
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 md:py-8 space-y-6 pb-24 md:pb-12">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="size-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground tracking-tight">
              {dict.admin?.title ?? "Admin Dashboard"}
            </h1>
            <Badge variant="default" className="text-xs font-semibold">
              Admin
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {dict.admin?.subtitle ??
              "Platform moderation, reports management, and listing review."}
          </p>
        </div>
      </div>

      {/* Stats Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Open Reports */}
        <Card className="p-4 flex flex-col justify-between gap-3 border-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">
              {dict.admin?.stats?.openReports ?? "Open Reports"}
            </span>
            <div className="size-8 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
              <AlertTriangle className="size-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            {stats.openReportsCount}
          </div>
        </Card>

        {/* Pending Moderation */}
        <Card className="p-4 flex flex-col justify-between gap-3 border-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">
              {dict.admin?.stats?.pendingModeration ?? "Pending Moderation"}
            </span>
            <div className="size-8 rounded-lg bg-highlight/15 text-highlight flex items-center justify-center shrink-0">
              <Clock className="size-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            {stats.pendingListingsCount}
          </div>
        </Card>

        {/* Total Listings */}
        <Card className="p-4 flex flex-col justify-between gap-3 border-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">
              {dict.admin?.stats?.totalListings ?? "Total Listings"}
            </span>
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Home className="size-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            {stats.totalListingsCount}
          </div>
        </Card>

        {/* Total Users */}
        <Card className="p-4 flex flex-col justify-between gap-3 border-border shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">
              {dict.admin?.stats?.totalUsers ?? "Total Users"}
            </span>
            <div className="size-8 rounded-lg bg-muted text-foreground flex items-center justify-center shrink-0">
              <Users className="size-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-foreground">
            {stats.totalUsersCount}
          </div>
        </Card>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex items-center border-b border-border gap-2 sm:gap-6">
        <button
          type="button"
          onClick={() => setActiveTab("reports")}
          className={`flex items-center gap-2 pb-3 pt-1 px-1 font-medium text-sm sm:text-base border-b-2 transition-colors min-h-11 md:min-h-9 -mb-px ${
            activeTab === "reports"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <ShieldAlert className="size-4 shrink-0" />
          <span>{dict.admin?.tabs?.reportsQueue ?? "Reports Queue"}</span>
          {stats.openReportsCount > 0 && (
            <Badge variant="destructive" className="ml-1 text-xs px-1.5 py-0 h-5">
              {stats.openReportsCount}
            </Badge>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("listings")}
          className={`flex items-center gap-2 pb-3 pt-1 px-1 font-medium text-sm sm:text-base border-b-2 transition-colors min-h-11 md:min-h-9 -mb-px ${
            activeTab === "listings"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="size-4 shrink-0" />
          <span>
            {dict.admin?.tabs?.listingsModeration ?? "Listings Moderation"}
          </span>
          {stats.pendingListingsCount > 0 && (
            <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0 h-5">
              {stats.pendingListingsCount}
            </Badge>
          )}
        </button>
      </div>

      {/* Tab 1: Reports Queue */}
      {activeTab === "reports" && (
        <div className="space-y-4 animate-feature-in">
          {/* Status Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {(
              [
                {
                  key: "OPEN",
                  label: dict.admin?.reports?.filterOpen ?? "Open",
                },
                {
                  key: "RESOLVED",
                  label: dict.admin?.reports?.filterResolved ?? "Resolved",
                },
                {
                  key: "DISMISSED",
                  label: dict.admin?.reports?.filterDismissed ?? "Dismissed",
                },
                { key: "ALL", label: dict.admin?.reports?.filterAll ?? "All" },
              ] as const
            ).map(({ key, label }) => {
              const isSelected = reportFilter === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleReportFilterChange(key)}
                  className={`inline-flex items-center justify-center rounded-full px-3.5 py-1 text-xs font-medium border transition-colors min-h-11 md:min-h-8 shrink-0 ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-muted-foreground border-border hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {/* Reports Content */}
          {isReportsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-5 rounded-xl border border-border bg-card space-y-3">
                  <div className="flex justify-between">
                    <div className="h-5 w-32 rounded-full skeleton-shimmer" />
                    <div className="h-4 w-24 rounded skeleton-shimmer" />
                  </div>
                  <div className="h-12 w-full rounded-lg skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : reports.length === 0 ? (
            <Card className="p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3 border-dashed border-border bg-card">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <FileCheck className="size-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-heading font-semibold text-foreground text-base">
                  {dict.admin?.reports?.emptyTitle ?? "No reports found"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {dict.admin?.reports?.emptyDesc ??
                    "There are no reports matching the selected filter."}
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => {
                const isResolving =
                  reportActionId === report.id && report.status === "OPEN"
                const reasonLabel =
                  dict.admin?.reports?.reasons?.[report.reason] ?? report.reason
                const formattedDate = formatDateTime(report.createdAt, lang)
                const listingPhoto = report.listing.photos?.[0]?.imageUrl

                return (
                  <Card
                    key={report.id}
                    className="p-4 sm:p-5 border-border shadow-xs space-y-4"
                  >
                    {/* Header Row: Reason, Status & Timestamp */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant={getReasonBadgeVariant(report.reason)}
                          className="text-xs uppercase font-medium"
                        >
                          {reasonLabel}
                        </Badge>
                        <Badge
                          variant={
                            report.status === "OPEN"
                              ? "default"
                              : report.status === "RESOLVED"
                                ? "secondary"
                                : "outline"
                          }
                          className="text-xs"
                        >
                          {report.status}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formattedDate}
                      </span>
                    </div>

                    {/* Reported Listing Box */}
                    <div className="rounded-lg border border-border/80 bg-muted/30 p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative size-14 rounded-md overflow-hidden bg-muted shrink-0 border border-border">
                          {listingPhoto ? (
                            <Image
                              src={listingPhoto}
                              alt={report.listing.title}
                              fill
                              sizes="56px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="size-full flex items-center justify-center text-muted-foreground">
                              <Home className="size-5" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <h4 className="font-medium text-sm text-foreground truncate">
                            {report.listing.title}
                          </h4>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="size-3 shrink-0" />
                              <span className="truncate">
                                {report.listing.area}
                              </span>
                            </span>
                            <span>•</span>
                            <span className="font-semibold text-foreground">
                              ৳ {report.listing.monthlyRent.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {dict.admin?.reports?.reportedBy ?? "Owner"}:{" "}
                            {report.listing.owner.name} ({report.listing.owner.email})
                          </p>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        className="min-h-11 md:min-h-8 shrink-0 w-full sm:w-auto"
                        render={
                          <a
                            href={`/${lang}/listings/${report.listing.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gap-1.5 inline-flex items-center justify-center"
                          />
                        }
                      >
                        <span>
                          {dict.admin?.reports?.viewListing ?? "View Listing"}
                        </span>
                        <ExternalLink className="size-3.5" />
                      </Button>
                    </div>

                    {/* Reporter Info & Details Box */}
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Avatar size="sm" className="size-5">
                          {report.reporter.avatarUrl ? (
                            <AvatarImage
                              src={report.reporter.avatarUrl}
                              alt={report.reporter.name}
                            />
                          ) : null}
                          <AvatarFallback className="text-xs">
                            {report.reporter.name.slice(0, 1).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span>
                          <strong className="text-foreground">
                            {report.reporter.name}
                          </strong>{" "}
                          ({report.reporter.email})
                        </span>
                      </div>

                      {report.details && (
                        <div className="rounded-md bg-muted/60 p-3 text-xs sm:text-sm text-foreground border-l-2 border-primary">
                          <span className="font-semibold block text-xs text-muted-foreground mb-1">
                            {dict.admin?.reports?.details ?? "Details"}:
                          </span>
                          <p className="whitespace-pre-wrap">{report.details}</p>
                        </div>
                      )}
                    </div>

                    {/* One-click Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
                      {report.status === "OPEN" ? (
                        <>
                          <Button
                            variant="default"
                            size="sm"
                            disabled={isResolving}
                            onClick={() =>
                              handleReportAction(report.id, "RESOLVED")
                            }
                            className="min-h-11 md:min-h-8 gap-1.5"
                          >
                            <CheckCircle2 className="size-4" />
                            <span>
                              {isResolving
                                ? dict.admin?.reports?.resolving ?? "Resolving..."
                                : dict.admin?.reports?.resolve ?? "Resolve"}
                            </span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isResolving}
                            onClick={() =>
                              handleReportAction(report.id, "DISMISSED")
                            }
                            className="min-h-11 md:min-h-8 gap-1.5"
                          >
                            <XCircle className="size-4" />
                            <span>
                              {dict.admin?.reports?.dismiss ?? "Dismiss"}
                            </span>
                          </Button>
                        </>
                      ) : (
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs text-muted-foreground">
                            {report.reviewedBy
                              ? `Reviewed by ${report.reviewedBy.name}`
                              : `Status: ${report.status}`}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isResolving}
                            onClick={() =>
                              handleReportAction(report.id, "OPEN")
                            }
                            className="min-h-11 md:min-h-8 gap-1 text-xs"
                          >
                            <RotateCcw className="size-3.5" />
                            <span>Reopen</span>
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Listings Moderation */}
      {activeTab === "listings" && (
        <div className="space-y-4 animate-feature-in">
          {/* Controls: Search and Filter Chips */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  dict.admin?.listings?.searchPlaceholder ??
                  "Search listings by title, area, or owner..."
                }
                className="pl-9 pr-8 h-11 md:h-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(
                [
                  {
                    key: "ALL",
                    label: dict.admin?.listings?.filterAll ?? "All",
                  },
                  {
                    key: "PENDING",
                    label: dict.admin?.listings?.filterPending ?? "Pending",
                  },
                  {
                    key: "APPROVED",
                    label: dict.admin?.listings?.filterApproved ?? "Approved",
                  },
                  {
                    key: "REJECTED",
                    label: dict.admin?.listings?.filterRejected ?? "Rejected",
                  },
                ] as const
              ).map(({ key, label }) => {
                const isSelected = listingFilter === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleListingFilterChange(key)}
                    className={`inline-flex items-center justify-center rounded-full px-3.5 py-1 text-xs font-medium border transition-colors min-h-11 md:min-h-8 shrink-0 ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted text-muted-foreground border-border hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Listings Content */}
          {isListingsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 w-full rounded-xl border border-border skeleton-shimmer" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <Card className="p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3 border-dashed border-border bg-card">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                <Home className="size-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-heading font-semibold text-foreground text-base">
                  {dict.admin?.listings?.emptyTitle ?? "No listings found"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {dict.admin?.listings?.emptyDesc ??
                    "No accommodations match your filter or search query."}
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {/* Desktop Table View (>=md) */}
              <div className="hidden md:block rounded-xl border border-border bg-card overflow-hidden shadow-xs">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                      <th className="py-3 px-4">Listing</th>
                      <th className="py-3 px-4">Author</th>
                      <th className="py-3 px-4">Rent</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {listings.map((listing) => {
                      const isActing = listingActionId === listing.id
                      const thumbnail = listing.photos[0]?.imageUrl
                      return (
                        <tr
                          key={listing.id}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative size-12 rounded-md overflow-hidden bg-muted shrink-0 border border-border">
                                {thumbnail ? (
                                  <Image
                                    src={thumbnail}
                                    alt={listing.title}
                                    fill
                                    sizes="48px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="size-full flex items-center justify-center text-muted-foreground">
                                    <Home className="size-4" />
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 max-w-xs">
                                <Link
                                  href={`/${lang}/listings/${listing.id}`}
                                  target="_blank"
                                  className="font-medium text-foreground hover:text-primary transition-colors truncate block"
                                >
                                  {listing.title}
                                </Link>
                                <span className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                                  <MapPin className="size-3 shrink-0" />
                                  <span className="truncate">
                                    {listing.area}
                                  </span>
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Avatar size="sm" className="size-6">
                                {listing.owner.avatarUrl ? (
                                  <AvatarImage
                                    src={listing.owner.avatarUrl}
                                    alt={listing.owner.name}
                                  />
                                ) : null}
                                <AvatarFallback className="text-xs">
                                  {listing.owner.name.slice(0, 1).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col text-xs min-w-0">
                                <span className="font-medium text-foreground truncate">
                                  {listing.owner.name}
                                </span>
                                <span className="text-muted-foreground truncate">
                                  {listing.owner.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 font-semibold text-foreground whitespace-nowrap">
                            ৳ {listing.monthlyRent.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <Badge
                              variant={
                                listing.moderationStatus === "APPROVED"
                                  ? "secondary"
                                  : listing.moderationStatus === "REJECTED"
                                    ? "destructive"
                                    : "outline"
                              }
                              className="text-xs"
                            >
                              {listing.moderationStatus}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5 justify-end">
                              {listing.moderationStatus !== "APPROVED" && (
                                <Button
                                  variant="default"
                                  size="sm"
                                  disabled={isActing}
                                  onClick={() =>
                                    handleModerationAction(
                                      listing.id,
                                      "APPROVED",
                                    )
                                  }
                                  className="h-8 px-2.5 text-xs gap-1"
                                >
                                  <Check className="size-3.5" />
                                  <span>
                                    {dict.admin?.listings?.approve ?? "Approve"}
                                  </span>
                                </Button>
                              )}
                              {listing.moderationStatus !== "REJECTED" && (
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  disabled={isActing}
                                  onClick={() =>
                                    handleModerationAction(
                                      listing.id,
                                      "REJECTED",
                                    )
                                  }
                                  className="h-8 px-2.5 text-xs gap-1"
                                >
                                  <Ban className="size-3.5" />
                                  <span>
                                    {dict.admin?.listings?.reject ?? "Reject"}
                                  </span>
                                </Button>
                              )}
                              {listing.moderationStatus !== "PENDING" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isActing}
                                  onClick={() =>
                                    handleModerationAction(
                                      listing.id,
                                      "PENDING",
                                    )
                                  }
                                  className="h-8 px-2 text-xs gap-1"
                                >
                                  <Clock className="size-3" />
                                  <span>Pending</span>
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                nativeButton={false}
                                className="h-8 px-2 text-xs"
                                render={
                                  <a
                                    href={`/${lang}/listings/${listing.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="View listing in new tab"
                                  />
                                }
                              >
                                <ExternalLink className="size-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View (<md) */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {listings.map((listing) => {
                  const isActing = listingActionId === listing.id
                  const thumbnail = listing.photos[0]?.imageUrl
                  return (
                    <Card
                      key={listing.id}
                      className="p-4 border-border shadow-xs space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative size-16 rounded-lg overflow-hidden bg-muted shrink-0 border border-border">
                          {thumbnail ? (
                            <Image
                              src={thumbnail}
                              alt={listing.title}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="size-full flex items-center justify-center text-muted-foreground">
                              <Home className="size-5" />
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-medium text-sm text-foreground truncate">
                              {listing.title}
                            </h4>
                            <Badge
                              variant={
                                listing.moderationStatus === "APPROVED"
                                  ? "secondary"
                                  : listing.moderationStatus === "REJECTED"
                                    ? "destructive"
                                    : "outline"
                              }
                              className="text-xs shrink-0"
                            >
                              {listing.moderationStatus}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                            <MapPin className="size-3 shrink-0" />
                            <span className="truncate">{listing.area}</span>
                          </div>
                          <div className="text-sm font-semibold text-foreground">
                            ৳ {listing.monthlyRent.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      {/* Author row */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/60">
                        <span className="truncate">
                          {listing.owner.name} ({listing.owner.email})
                        </span>
                        <a
                          href={`/${lang}/listings/${listing.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary font-medium inline-flex items-center gap-1 shrink-0 ml-2"
                        >
                          <span>{dict.admin?.listings?.viewListing ?? "View"}</span>
                          <ExternalLink className="size-3" />
                        </a>
                      </div>

                      {/* Action buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        {listing.moderationStatus !== "APPROVED" && (
                          <Button
                            variant="default"
                            size="sm"
                            disabled={isActing}
                            onClick={() =>
                              handleModerationAction(listing.id, "APPROVED")
                            }
                            className="min-h-11 gap-1 text-xs"
                          >
                            <Check className="size-3.5" />
                            <span>
                              {dict.admin?.listings?.approve ?? "Approve"}
                            </span>
                          </Button>
                        )}
                        {listing.moderationStatus !== "REJECTED" && (
                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isActing}
                            onClick={() =>
                              handleModerationAction(listing.id, "REJECTED")
                            }
                            className="min-h-11 gap-1 text-xs"
                          >
                            <Ban className="size-3.5" />
                            <span>
                              {dict.admin?.listings?.reject ?? "Reject"}
                            </span>
                          </Button>
                        )}
                        {listing.moderationStatus !== "PENDING" && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isActing}
                            onClick={() =>
                              handleModerationAction(listing.id, "PENDING")
                            }
                            className="min-h-11 gap-1 text-xs col-span-2"
                          >
                            <Clock className="size-3.5" />
                            <span>
                              {dict.admin?.listings?.setPending ?? "Set Pending"}
                            </span>
                          </Button>
                        )}
                      </div>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
