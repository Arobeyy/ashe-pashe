import { NextResponse, connection, type NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import {
  getUserProfile,
  getUserListings,
  updateUserProfile,
  type UpdateUserProfileInput,
} from "@/lib/users"
import type { ApiResponse, ListingCard, UserPublic } from "@/types"

type RouteContext = {
  params: Promise<{ id: string }>
}

type UserWithListings = {
  user: UserPublic
  listings: ListingCard[]
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse<ApiResponse<UserWithListings>>> {
  await connection()
  try {
    const { id } = await context.params
    const session = await getSession(request)
    const user = await getUserProfile(id, session?.userId)

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 },
      )
    }

    const listings = await getUserListings(id, session?.userId)
    return NextResponse.json({
      success: true,
      data: { user, listings },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse<ApiResponse<UserPublic>>> {
  try {
    const { id } = await context.params
    const session = await getSession(request)

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      )
    }

    // Only profile owner or platform admin may update profile details
    if (session.userId !== id && session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Forbidden: You cannot edit another user's profile" },
        { status: 403 },
      )
    }

    const body = (await request.json().catch(() => null)) as UpdateUserProfileInput | null
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid request payload" },
        { status: 400 },
      )
    }

    if (body.name !== undefined && (typeof body.name !== "string" || body.name.trim().length < 2)) {
      return NextResponse.json(
        { success: false, error: "Name must be at least 2 characters" },
        { status: 400 },
      )
    }

    const updatedUser = await updateUserProfile(id, body)
    return NextResponse.json({ success: true, data: updatedUser })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
