"use client"

import * as React from "react"
import Image from "next/image"
import {
  Calendar,
  MapPin,
  CheckCircle2,
  Building2,
  Users,
  Eye,
  Edit2,
  Sparkles,
  Bed,
  DoorClosed,
  ShieldCheck,
  Check,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AccommodationType, GenderPreference, TenantType } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type PostStepReviewProps = {
  title: string
  accommodationType: AccommodationType
  monthlyRent: string
  billsIncluded: boolean
  description: string
  area: string
  address: string
  latitude: number
  longitude: number
  locationPrecision: "APPROXIMATE" | "EXACT"
  genderPreference: GenderPreference | ""
  tenantType: TenantType | ""
  facilities: string[]
  totalRooms: string
  totalWashrooms: string
  balconies: string
  floorLevel: string
  availableFrom: string
  setAvailableFrom: (value: string) => void
  photos: string[]
  onJumpToStep: (stepNumber: number) => void
  dict?: Dictionary
}

export function PostStepReview({
  title,
  accommodationType,
  monthlyRent,
  billsIncluded,
  description,
  area,
  address,
  latitude,
  longitude,
  locationPrecision,
  genderPreference,
  tenantType,
  facilities,
  totalRooms,
  totalWashrooms,
  balconies,
  floorLevel,
  availableFrom,
  setAvailableFrom,
  photos,
  onJumpToStep,
  dict,
}: PostStepReviewProps) {
  const coverPhoto = photos[0] || null

  const handleSetToday = () => {
    const today = new Date().toISOString().split("T")[0]
    setAvailableFrom(today)
  }

  const handleSetNextMonth = () => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    d.setDate(1)
    setAvailableFrom(d.toISOString().split("T")[0])
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Available From Date */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <Calendar className="size-4 text-primary" />
            {dict?.post?.availableFromLabel ?? "Available From Date"}
            <span className="text-destructive">*</span>
          </label>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSetToday}
              className="h-7 text-xs rounded-lg"
            >
              Immediately
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSetNextMonth}
              className="h-7 text-xs rounded-lg"
            >
              1st of Next Month
            </Button>
          </div>
        </div>

        <Input
          type="date"
          value={availableFrom}
          onChange={(e) => setAvailableFrom(e.target.value)}
          className="h-11 rounded-lg text-sm max-w-xs"
        />
      </div>

      {/* Grid: Summary + Live Card Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Structured Summary Details */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">
              {dict?.post?.summaryDetails ?? "Listing Summary"}
            </h3>
            <span className="text-xs text-muted-foreground">Click edit to modify any section</span>
          </div>

          {/* Section 1: Basic Info */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                1. Basic Info
              </span>
              <button
                type="button"
                onClick={() => onJumpToStep(1)}
                className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
              >
                <Edit2 className="size-3" />
                Edit
              </button>
            </div>
            <div className="text-sm font-bold text-foreground">{title || "Untitled Listing"}</div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary" className="font-semibold text-foreground">
                ৳{monthlyRent ? Number(monthlyRent).toLocaleString() : "0"} / month
              </Badge>
              {billsIncluded ? (
                <Badge variant="outline" className="text-primary border-primary/40">
                  Bills Included
                </Badge>
              ) : (
                <Badge variant="outline">Bills Excluded</Badge>
              )}
              <Badge variant="outline">{accommodationType}</Badge>
            </div>
            {description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-1 italic">
                &ldquo;{description}&rdquo;
              </p>
            )}
          </div>

          {/* Section 2: Location */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                2. Location
              </span>
              <button
                type="button"
                onClick={() => onJumpToStep(2)}
                className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
              >
                <Edit2 className="size-3" />
                Edit
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
              <MapPin className="size-4 text-primary shrink-0" />
              <span>{area || "Area not specified"}, Dhaka</span>
            </div>
            <div className="text-xs text-muted-foreground pl-5.5">{address || "No address entered"}</div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground pl-5.5">
              <span className="font-mono">
                {latitude.toFixed(4)}, {longitude.toFixed(4)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="size-3 text-primary" />
                {locationPrecision === "EXACT" ? "Exact Pinpoint" : "Approximate Area"}
              </span>
            </div>
          </div>

          {/* Section 3: Tenancy & Amenities */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                3. Tenancy & Details
              </span>
              <button
                type="button"
                onClick={() => onJumpToStep(3)}
                className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
              >
                <Edit2 className="size-3" />
                Edit
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground">For:</span>
              <Badge variant="secondary">
                {genderPreference === "MALE"
                  ? "Male Only"
                  : genderPreference === "FEMALE"
                    ? "Female Only"
                    : "Any Gender"}
              </Badge>
              <Badge variant="secondary">
                {tenantType === "BACHELOR"
                  ? "Bachelor / Student"
                  : tenantType === "FAMILY"
                    ? "Family"
                    : "Any Tenant"}
              </Badge>
            </div>

            {(totalRooms || totalWashrooms || balconies || floorLevel) && (
              <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                <div className="rounded-lg bg-muted/40 p-1.5">
                  <div className="text-xs font-bold">{totalRooms || "-"}</div>
                  <div className="text-xs text-muted-foreground scale-90">Rooms</div>
                </div>
                <div className="rounded-lg bg-muted/40 p-1.5">
                  <div className="text-xs font-bold">{totalWashrooms || "-"}</div>
                  <div className="text-xs text-muted-foreground scale-90">Baths</div>
                </div>
                <div className="rounded-lg bg-muted/40 p-1.5">
                  <div className="text-xs font-bold">{balconies || "-"}</div>
                  <div className="text-xs text-muted-foreground scale-90">Balconies</div>
                </div>
                <div className="rounded-lg bg-muted/40 p-1.5">
                  <div className="text-xs font-bold">{floorLevel ? `${floorLevel}th` : "-"}</div>
                  <div className="text-xs text-muted-foreground scale-90">Floor</div>
                </div>
              </div>
            )}

            {facilities.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {facilities.map((fac) => (
                  <Badge key={fac} variant="outline" className="text-xs py-0.5">
                    {fac}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Photos */}
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                4. Photos ({photos.length})
              </span>
              <button
                type="button"
                onClick={() => onJumpToStep(4)}
                className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer"
              >
                <Edit2 className="size-3" />
                Edit
              </button>
            </div>
            {photos.length > 0 ? (
              <div className="flex items-center gap-2 overflow-x-auto py-1">
                {photos.map((p, idx) => (
                  <div
                    key={`${p}-${idx}`}
                    className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <Image
                      src={p}
                      alt={`Photo ${idx + 1}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-0 inset-x-0 bg-primary/90 text-primary-foreground text-xs text-center font-bold">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No photos added</p>
            )}
          </div>
        </div>

        {/* Right column: Live Card Feed Preview */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Eye className="size-4" />
            <span>{dict?.post?.previewBadge ?? "Live Feed Preview"}</span>
          </div>

          {/* Feed Card Representation */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all">
            {/* Photo preview */}
            <div className="relative aspect-16/10 w-full bg-muted">
              {coverPhoto ? (
                <Image
                  src={coverPhoto}
                  alt={title || "Listing preview"}
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-muted-foreground/60">
                  <Building2 className="size-10 mb-1" />
                  <span className="text-xs">No cover photo</span>
                </div>
              )}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <Badge className="bg-primary text-primary-foreground font-semibold text-xs shadow-sm">
                  {accommodationType}
                </Badge>
                {billsIncluded && (
                  <Badge variant="secondary" className="text-xs shadow-sm">
                    Bills Inc.
                  </Badge>
                )}
              </div>
              <div className="absolute bottom-3 right-3 rounded-lg bg-background/90 px-2 py-1 text-xs font-bold text-foreground shadow-sm">
                ৳{monthlyRent ? Number(monthlyRent).toLocaleString() : "0"}/mo
              </div>
            </div>

            {/* Card Content */}
            <div className="flex flex-col gap-2.5 p-4">
              <h4 className="text-base font-bold text-foreground line-clamp-1">
                {title || "Your listing title will appear here"}
              </h4>

              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="size-3.5 text-primary shrink-0" />
                <span className="line-clamp-1">{area ? `${area}, Dhaka` : "Dhaka, Bangladesh"}</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <Badge variant="outline" className="text-xs py-0.5">
                  {genderPreference === "MALE"
                    ? "Male"
                    : genderPreference === "FEMALE"
                      ? "Female"
                      : "Any gender"}
                </Badge>
                <Badge variant="outline" className="text-xs py-0.5">
                  {tenantType}
                </Badge>
                {facilities.slice(0, 2).map((fac) => (
                  <Badge key={fac} variant="secondary" className="text-xs py-0.5">
                    {fac}
                  </Badge>
                ))}
                {facilities.length > 2 && (
                  <span className="text-xs text-muted-foreground">+{facilities.length - 2} more</span>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="size-3 text-primary" />
                  Avail: {availableFrom || "Immediate"}
                </span>
                <span className="text-primary font-medium">Just now</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
