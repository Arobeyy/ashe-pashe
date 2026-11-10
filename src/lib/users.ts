import { db } from "@/lib/db"
import { parseFacilities } from "@/lib/listings"
import type {
  AccommodationType,
  GenderPreference,
  ListingCard,
  TenantType,
  UserPublic,
  UserRole,
} from "@/types"

export type UpdateUserProfileInput = {
  name?: string
  phone?: string | null
  occupation?: string | null
  education?: string | null
  location?: string | null
  bio?: string | null
  interests?: string[]
  avatarUrl?: string | null
  coverUrl?: string | null
  showContactInfo?: boolean
}

// Parses stored JSON array or comma-separated interests safely
export function parseInterests(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean)
  }
  if (typeof input === "string") {
    try {
      const parsed = JSON.parse(input)
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean)
      }
    } catch {
      return input
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    }
  }
  return []
}

// Fetches public user profile respecting phone visibility preferences
export async function getUserProfile(
  userId: string,
  viewerId?: string,
): Promise<UserPublic | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      _count: {
        select: {
          listings: true,
          savedListings: true,
          comments: true,
        },
      },
    },
  })

  if (!user) return null

  // Owner always views phone; logged-in users view phone only if permitted
  const isOwner = viewerId === user.id
  const canViewPhone = isOwner || (Boolean(viewerId) && user.showContactInfo)
  const phone = canViewPhone ? user.phone : null

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone,
    avatarUrl: user.avatarUrl,
    coverUrl: user.coverUrl,
    occupation: user.occupation,
    education: user.education,
    location: user.location,
    bio: user.bio,
    interests: parseInterests(user.interests),
    showContactInfo: user.showContactInfo,
    role: user.role as UserRole,
    createdAt: user.createdAt.toISOString(),
    _count: user._count,
  }
}

// Retrieves user's accommodations formatted as ListingCards
export async function getUserListings(
  userId: string,
  viewerId?: string,
): Promise<ListingCard[]> {
  const isOwner = viewerId === userId

  // Non-owners only see approved and visible listings
  const where = isOwner
    ? { ownerId: userId, moderationStatus: { not: "REJECTED" } }
    : { ownerId: userId, moderationStatus: "APPROVED", availabilityStatus: { not: "HIDDEN" } }

  const rawListings = await db.accommodationListing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      photos: { orderBy: { displayOrder: "asc" } },
      owner: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          occupation: true,
          education: true,
        },
      },
      _count: {
        select: {
          comments: true,
          savedByUsers: true,
        },
      },
    },
  })

  let savedIds = new Set<string>()
  if (viewerId && rawListings.length > 0) {
    const saved = await db.savedListing.findMany({
      where: {
        userId: viewerId,
        listingId: { in: rawListings.map((l) => l.id) },
      },
      select: { listingId: true },
    })
    savedIds = new Set(saved.map((s) => s.listingId))
  }

  return rawListings.map((listing) => ({
    id: listing.id,
    ownerId: listing.ownerId,
    title: listing.title,
    description: listing.description,
    monthlyRent: listing.monthlyRent,
    billsIncluded: listing.billsIncluded,
    area: listing.area,
    address: listing.address,
    latitude: listing.latitude,
    longitude: listing.longitude,
    locationPrecision: (listing.locationPrecision as "APPROXIMATE" | "EXACT") || "APPROXIMATE",
    accommodationType: listing.accommodationType as AccommodationType,
    genderPreference: listing.genderPreference as GenderPreference,
    tenantType: listing.tenantType as TenantType,
    facilities: parseFacilities(listing.facilities),
    totalRooms: listing.totalRooms,
    totalWashrooms: listing.totalWashrooms,
    balconies: listing.balconies,
    floorLevel: listing.floorLevel,
    availabilityStatus: listing.availabilityStatus as ListingCard["availabilityStatus"],
    availableFrom: listing.availableFrom.toISOString(),
    createdAt: listing.createdAt.toISOString(),
    photos: listing.photos.map((p) => ({
      id: p.id,
      imageUrl: p.imageUrl,
      displayOrder: p.displayOrder,
    })),
    owner: listing.owner,
    commentsCount: listing._count.comments,
    savedCount: listing._count.savedByUsers,
    isSaved: savedIds.has(listing.id),
  }))
}

// Updates editable user profile attributes and returns updated profile
export async function updateUserProfile(
  userId: string,
  input: UpdateUserProfileInput,
): Promise<UserPublic> {
  const existing = await db.user.findUnique({
    where: { id: userId },
    select: { id: true },
  })

  if (!existing) {
    throw new Error("User not found")
  }

  const data: Record<string, unknown> = {}

  if (input.name !== undefined) {
    const trimmed = input.name.trim()
    if (trimmed.length < 2) {
      throw new Error("Name must be at least 2 characters")
    }
    data.name = trimmed
  }

  if (input.phone !== undefined) {
    data.phone = input.phone ? input.phone.trim() : null
  }
  if (input.occupation !== undefined) {
    data.occupation = input.occupation ? input.occupation.trim() : null
  }
  if (input.education !== undefined) {
    data.education = input.education ? input.education.trim() : null
  }
  if (input.location !== undefined) {
    data.location = input.location ? input.location.trim() : null
  }
  if (input.bio !== undefined) {
    data.bio = input.bio ? input.bio.trim() : null
  }
  if (input.avatarUrl !== undefined) {
    data.avatarUrl = input.avatarUrl ? input.avatarUrl.trim() : null
  }
  if (input.coverUrl !== undefined) {
    data.coverUrl = input.coverUrl ? input.coverUrl.trim() : null
  }
  if (input.showContactInfo !== undefined) {
    data.showContactInfo = Boolean(input.showContactInfo)
  }
  if (input.interests !== undefined) {
    const cleanInterests = Array.from(
      new Set(input.interests.map((i) => String(i).trim()).filter(Boolean)),
    )
    data.interests = JSON.stringify(cleanInterests)
  }

  await db.user.update({
    where: { id: userId },
    data,
  })

  const updated = await getUserProfile(userId, userId)
  if (!updated) {
    throw new Error("Failed to load updated user")
  }
  return updated
}
