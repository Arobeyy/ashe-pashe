import { db } from "@/lib/db"
import { parseFacilities } from "@/lib/listings"
import type { AccommodationType, GenderPreference, ListingCard, TenantType } from "@/types"

/**
 * Retrieves all saved listings for a user formatted as ListingCard objects.
 */
export async function getSavedListings(userId: string): Promise<ListingCard[]> {
  const saved = await db.savedListing.findMany({
    where: {
      userId,
      listing: {
        moderationStatus: { not: "REJECTED" },
      },
    },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        include: {
          photos: {
            orderBy: { displayOrder: "asc" },
          },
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
      },
    },
  })

  return saved.map(({ listing }) => ({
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
    isSaved: true,
  }))
}

/**
 * Returns an array of listing IDs bookmarked by the user.
 */
export async function getSavedListingIds(userId: string): Promise<string[]> {
  const saved = await db.savedListing.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { listingId: true },
  })

  return saved.map((s) => s.listingId)
}

/**
 * Toggles the saved/bookmarked state for a user and listing.
 */
export async function toggleSaveListing(
  userId: string,
  listingId: string,
): Promise<{ saved: boolean; listingId: string; savedCount: number }> {
  const listing = await db.accommodationListing.findUnique({
    where: { id: listingId },
    select: { id: true },
  })

  if (!listing) {
    throw new Error("Listing not found")
  }

  const existing = await db.savedListing.findUnique({
    where: {
      userId_listingId: {
        userId,
        listingId,
      },
    },
  })

  if (existing) {
    await db.savedListing.delete({
      where: { id: existing.id },
    })
    const savedCount = await db.savedListing.count({
      where: { listingId },
    })
    return { saved: false, listingId, savedCount }
  }

  await db.savedListing.create({
    data: {
      userId,
      listingId,
    },
  })
  const savedCount = await db.savedListing.count({
    where: { listingId },
  })
  return { saved: true, listingId, savedCount }
}
