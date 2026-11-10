import { NextResponse, type NextRequest } from "next/server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth"
import { updateListingModeration } from "@/lib/admin"
import type {
  AdminListingItem,
  ApiResponse,
  ModerationStatus,
  UpdateListingModerationInput,
} from "@/types"

type RouteContext = {
  params: Promise<{ id: string }>
}

const ALLOWED_MODERATION_STATUSES: ModerationStatus[] = [
  "PENDING",
  "APPROVED",
  "REJECTED",
]

// Updates the moderation review status for an accommodation listing
export async function PATCH(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse<ApiResponse<AdminListingItem>>> {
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

    const { id } = await context.params

    let body: UpdateListingModerationInput
    try {
      body = (await request.json()) as UpdateListingModerationInput
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 })
    }

    if (!body.moderationStatus || !ALLOWED_MODERATION_STATUSES.includes(body.moderationStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid moderation status. Must be one of: ${ALLOWED_MODERATION_STATUSES.join(", ")}`,
        },
        { status: 400 },
      )
    }

    const existing = await db.accommodationListing.findUnique({
      where: { id },
      select: { id: true },
    })

    if (!existing) {
      return NextResponse.json({ success: false, error: "Listing not found" }, { status: 404 })
    }

    const data = await updateListingModeration(id, body.moderationStatus)

    return NextResponse.json({ success: true, data })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
