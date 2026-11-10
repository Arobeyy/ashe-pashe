import { NextResponse, connection, type NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import { getSavedListingIds, getSavedListings, toggleSaveListing } from "@/lib/saved"
import type { ApiResponse, ListingCard } from "@/types"

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<{ saved: boolean; listingId: string; savedCount: number }>>> {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    let body: { listingId?: string }
    try {
      body = (await request.json()) as { listingId?: string }
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 })
    }

    const listingId = body.listingId?.trim()
    if (!listingId) {
      return NextResponse.json({ success: false, error: "listingId is required" }, { status: 400 })
    }

    const result = await toggleSaveListing(session.userId, listingId)
    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    if (message === "Listing not found") {
      return NextResponse.json({ success: false, error: message }, { status: 404 })
    }
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function GET(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<ListingCard[] | string[]>>> {
  await connection()
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const idsOnly = request.nextUrl.searchParams.get("idsOnly") === "true"

    if (idsOnly) {
      const ids = await getSavedListingIds(session.userId)
      return NextResponse.json({
        success: true,
        data: ids,
      })
    }

    const listings = await getSavedListings(session.userId)
    return NextResponse.json({
      success: true,
      data: listings,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
