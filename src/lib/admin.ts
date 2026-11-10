import { db } from "@/lib/db"
import type { Prisma } from "@prisma/client"
import type {
  AccommodationType,
  AdminListingItem,
  AdminStats,
  AvailabilityStatus,
  ModerationStatus,
  ReportItem,
  ReportReason,
  ReportStatus,
} from "@/types"

export type GetAdminReportsParams = {
  status?: string
  page?: number
  limit?: number
}

export type GetAdminReportsResult = {
  reports: ReportItem[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasMore: boolean
}

export type GetAdminListingsParams = {
  moderationStatus?: string
  search?: string
  page?: number
  limit?: number
}

export type GetAdminListingsResult = {
  listings: AdminListingItem[]
  total: number
  page: number
  limit: number
  totalPages: number
  hasMore: boolean
}

// Retrieves platform counters for admin overview dashboard
export async function getAdminStats(): Promise<AdminStats> {
  const [openReportsCount, pendingListingsCount, totalListingsCount, totalUsersCount] =
    await Promise.all([
      db.report.count({ where: { status: "OPEN" } }),
      db.accommodationListing.count({ where: { moderationStatus: "PENDING" } }),
      db.accommodationListing.count(),
      db.user.count(),
    ])

  return {
    openReportsCount,
    pendingListingsCount,
    totalListingsCount,
    totalUsersCount,
  }
}

// Fetches paginated reports with related reporter and listing data
export async function getAdminReports(
  params: GetAdminReportsParams = {},
): Promise<GetAdminReportsResult> {
  const page = Math.max(1, params.page ?? 1)
  const limit = Math.min(100, Math.max(1, params.limit ?? 20))
  const skip = (page - 1) * limit

  const where: Prisma.ReportWhereInput = {}
  if (params.status && params.status !== "ALL") {
    where.status = params.status
  } else if (!params.status) {
    where.status = "OPEN"
  }

  const [reports, total] = await Promise.all([
    db.report.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        reporter: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        listing: {
          select: {
            id: true,
            title: true,
            area: true,
            address: true,
            monthlyRent: true,
            accommodationType: true,
            availabilityStatus: true,
            moderationStatus: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            },
            photos: {
              take: 1,
              orderBy: { displayOrder: "asc" },
              select: { imageUrl: true },
            },
          },
        },
        reviewedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    db.report.count({ where }),
  ])

  const totalPages = Math.ceil(total / limit) || 1

  return {
    reports: reports.map((r): ReportItem => ({
      id: r.id,
      listingId: r.listingId,
      reporterId: r.reporterId,
      reason: r.reason as ReportReason,
      details: r.details,
      status: r.status as ReportStatus,
      reviewedById: r.reviewedById,
      reviewedAt: r.reviewedAt?.toISOString() || null,
      createdAt: r.createdAt.toISOString(),
      reporter: r.reporter,
      listing: {
        id: r.listing.id,
        title: r.listing.title,
        area: r.listing.area,
        address: r.listing.address,
        monthlyRent: r.listing.monthlyRent,
        accommodationType: r.listing.accommodationType as AccommodationType,
        availabilityStatus: r.listing.availabilityStatus as AvailabilityStatus,
        moderationStatus: r.listing.moderationStatus as ModerationStatus,
        owner: r.listing.owner,
        photos: r.listing.photos,
      },
      reviewedBy: r.reviewedBy,
    })),
    total,
    page,
    limit,
    totalPages,
    hasMore: page < totalPages,
  }
}

// Fetches listings for moderation with owner and photos
export async function getAdminListings(
  params: GetAdminListingsParams = {},
): Promise<GetAdminListingsResult> {
  const page = Math.max(1, params.page ?? 1)
  const limit = Math.min(100, Math.max(1, params.limit ?? 20))
  const skip = (page - 1) * limit

  const where: Prisma.AccommodationListingWhereInput = {}

  if (params.moderationStatus && params.moderationStatus !== "ALL") {
    where.moderationStatus = params.moderationStatus
  }

  if (params.search && params.search.trim().length > 0) {
    const term = params.search.trim()
    where.OR = [
      { title: { contains: term } },
      { area: { contains: term } },
      { address: { contains: term } },
      { owner: { name: { contains: term } } },
    ]
  }

  const [listings, total] = await Promise.all([
    db.accommodationListing.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        photos: {
          orderBy: { displayOrder: "asc" },
          select: {
            id: true,
            imageUrl: true,
            displayOrder: true,
          },
        },
      },
    }),
    db.accommodationListing.count({ where }),
  ])

  const totalPages = Math.ceil(total / limit) || 1

  return {
    listings: listings.map((l): AdminListingItem => ({
      id: l.id,
      title: l.title,
      area: l.area,
      address: l.address,
      monthlyRent: l.monthlyRent,
      billsIncluded: l.billsIncluded,
      accommodationType: l.accommodationType as AccommodationType,
      availabilityStatus: l.availabilityStatus as AvailabilityStatus,
      moderationStatus: l.moderationStatus as ModerationStatus,
      createdAt: l.createdAt.toISOString(),
      photos: l.photos,
      owner: l.owner,
    })),
    total,
    page,
    limit,
    totalPages,
    hasMore: page < totalPages,
  }
}

// Updates moderation status for an accommodation listing
export async function updateListingModeration(
  listingId: string,
  moderationStatus: ModerationStatus,
): Promise<AdminListingItem> {
  const updated = await db.accommodationListing.update({
    where: { id: listingId },
    data: { moderationStatus },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
      photos: {
        orderBy: { displayOrder: "asc" },
        select: {
          id: true,
          imageUrl: true,
          displayOrder: true,
        },
      },
    },
  })

  return {
    id: updated.id,
    title: updated.title,
    area: updated.area,
    address: updated.address,
    monthlyRent: updated.monthlyRent,
    billsIncluded: updated.billsIncluded,
    accommodationType: updated.accommodationType as AccommodationType,
    availabilityStatus: updated.availabilityStatus as AvailabilityStatus,
    moderationStatus: updated.moderationStatus as ModerationStatus,
    createdAt: updated.createdAt.toISOString(),
    photos: updated.photos,
    owner: updated.owner,
  }
}
