"use client"

import * as React from "react"
import Image from "next/image"
import {
  UploadCloud,
  X,
  ArrowLeft,
  ArrowRight,
  Plus,
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type PostStepPhotosProps = {
  photos: string[]
  setPhotos: React.Dispatch<React.SetStateAction<string[]>>
  dict?: Dictionary
}

export function PostStepPhotos({
  photos,
  setPhotos,
  dict,
}: PostStepPhotosProps) {
  const [isUploading, setIsUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState<string | null>(null)
  const [urlInput, setUrlInput] = React.useState("")
  const [isDragging, setIsDragging] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setIsUploading(true)
    setUploadError(null)

    const formData = new FormData()
    Array.from(fileList).forEach((file) => {
      formData.append("photos", file)
    })

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const json = await res.json()
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to upload images")
      }

      const uploadedUrls: string[] = json.data?.urls || [json.data?.url].filter(Boolean)
      setPhotos((prev) => [...prev, ...uploadedUrls])
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Error uploading files")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = urlInput.trim()
    if (!trimmed) return
    if (!photos.includes(trimmed)) {
      setPhotos((prev) => [...prev, trimmed])
    }
    setUrlInput("")
  }

  const handleRemove = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const handleMoveLeft = (index: number) => {
    if (index === 0) return
    setPhotos((prev) => {
      const next = [...prev]
      const temp = next[index - 1]
      next[index - 1] = next[index]
      next[index] = temp
      return next
    })
  }

  const handleMoveRight = (index: number) => {
    if (index === photos.length - 1) return
    setPhotos((prev) => {
      const next = [...prev]
      const temp = next[index + 1]
      next[index + 1] = next[index]
      next[index] = temp
      return next
    })
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Title & Guidelines */}
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-foreground">
          {dict?.post?.photosTitle ?? "Upload Accommodation Photos"}
        </h3>
        <p className="text-xs text-muted-foreground">
          {dict?.post?.photosSubtitle ??
            "Add at least 1 clear photo. Good lighting attracts 3x more inquiries."}
        </p>
      </div>

      {/* Drag & Drop Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border bg-card hover:bg-muted/40",
          isUploading && "pointer-events-none opacity-60",
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
          {isUploading ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <UploadCloud className="size-6" />
          )}
        </div>
        <span className="text-sm font-semibold text-foreground">
          {isUploading
            ? (dict?.post?.uploading ?? "Uploading photos...")
            : (dict?.post?.dragOrClick ?? "Drag & drop photos here, or click to browse")}
        </span>
        <span className="text-xs text-muted-foreground mt-1">
          {dict?.post?.supports ?? "PNG, JPG, WEBP up to 10MB each"}
        </span>
      </div>

      {uploadError && (
        <div className="flex items-center gap-2 p-3 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-xs">
          <AlertCircle className="size-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* URL Input Fallback */}
      <form onSubmit={handleAddUrl} className="flex items-center gap-2 max-w-md">
        <Input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder={dict?.post?.addByUrl ?? "Or paste an image URL..."}
          className="h-10 text-xs rounded-lg"
        />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="h-10 text-xs rounded-lg gap-1 shrink-0"
        >
          <Plus className="size-3.5" />
          {dict?.post?.addUrl ?? "Add URL"}
        </Button>
      </form>

      {/* Photos Grid & Management */}
      {photos.length > 0 ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-foreground">
              {photos.length} photo{photos.length > 1 ? "s" : ""} selected
            </span>
            <span className="text-xs text-muted-foreground">
              First photo is your cover thumbnail
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {photos.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs"
              >
                <div className="relative aspect-4/3 w-full bg-muted">
                  <Image
                    src={url}
                    alt={`Photo ${idx + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 25vw"
                    unoptimized
                  />
                  {idx === 0 && (
                    <Badge
                      className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs shadow-md"
                    >
                      {dict?.post?.coverBadge ?? "Cover Photo"}
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground hover:bg-destructive hover:text-destructive-foreground transition-colors shadow-sm cursor-pointer"
                    title={dict?.post?.deletePhoto ?? "Delete photo"}
                  >
                    <X className="size-3.5" />
                  </button>
                </div>

                {/* Reorder controls */}
                <div className="flex items-center justify-between p-1.5 bg-card border-t border-border text-xs">
                  <button
                    type="button"
                    onClick={() => handleMoveLeft(idx)}
                    disabled={idx === 0}
                    className="flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    title={dict?.post?.moveLeft ?? "Move left"}
                  >
                    <ArrowLeft className="size-3.5" />
                  </button>

                  <span className="font-mono text-xs text-muted-foreground">
                    #{idx + 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleMoveRight(idx)}
                    disabled={idx === photos.length - 1}
                    className="flex size-7 items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    title={dict?.post?.moveRight ?? "Move right"}
                  >
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 rounded-xl border border-dashed border-border bg-card/50 text-center">
          <ImageIcon className="size-8 text-muted-foreground/60 mb-2" />
          <p className="text-xs text-muted-foreground max-w-xs">
            {dict?.post?.noPhotosYet ??
              "No photos added yet. Listings with photos receive much faster responses."}
          </p>
        </div>
      )}
    </div>
  )
}
