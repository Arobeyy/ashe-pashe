import { NextResponse, type NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import { writeFile, mkdir } from "fs/promises"
import path from "path"

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif"])
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const contentType = request.headers.get("content-type") || ""
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { success: false, error: "Content-Type must be multipart/form-data" },
        { status: 400 },
      )
    }

    const formData = await request.formData()
    const files: File[] = []

    const photoEntries = formData.getAll("photos")
    const fileEntries = formData.getAll("files")
    const singleFile = formData.get("file")

    for (const entry of [...photoEntries, ...fileEntries]) {
      if (entry instanceof File && entry.size > 0) {
        files.push(entry)
      }
    }
    if (singleFile instanceof File && singleFile.size > 0 && files.length === 0) {
      files.push(singleFile)
    }

    if (files.length === 0) {
      return NextResponse.json({ success: false, error: "No files provided" }, { status: 400 })
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    await mkdir(uploadsDir, { recursive: true })

    const uploadedUrls: string[] = []

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { success: false, error: `File ${file.name} exceeds maximum size limit of 10MB` },
          { status: 400 },
        )
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg"
      if (!ALLOWED_EXTENSIONS.has(extension)) {
        return NextResponse.json(
          { success: false, error: `Unsupported file extension .${extension}. Allowed: jpg, jpeg, png, webp, gif` },
          { status: 400 },
        )
      }

      const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`
      const buffer = Buffer.from(await file.arrayBuffer())
      await writeFile(path.join(uploadsDir, filename), buffer)
      uploadedUrls.push(`/uploads/${filename}`)
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          urls: uploadedUrls,
          url: uploadedUrls[0],
        },
      },
      { status: 201 },
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error"
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
