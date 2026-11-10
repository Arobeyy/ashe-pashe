import { NextResponse, connection, type NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import { getAdminListings } from "@/lib/admin"
import type { AdminListingItem, ApiResponse } from "@/types"

// Returns paginated accommodations matching moderation status and search term
export async function GET(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<AdminListingItem[]>>> {
  await connection()
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403 },
      )
    }

    const searchParams = request.nextUrl?.searchParams ?? new URL(request.url).searchParams
    const moderationStatus = searchParams.get("moderationStatus") || undefined
    const search = searchParams.get("search") || undefined
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20))

    const { listings, total, totalPages, hasMore } = await getAdminListings({
      moderationStatus,
      search,
      page,
      limit,
    })

    return NextResponse.json({
      success: true,
      data: listings,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore,
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
