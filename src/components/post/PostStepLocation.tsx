"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { MapPin, Navigation, ShieldCheck, Crosshair } from "lucide-react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Dictionary } from "@/app/[lang]/dictionaries"

// Dynamically imports Leaflet map without SSR
const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 sm:h-80 w-full items-center justify-center rounded-xl border border-border bg-muted/40 text-xs text-muted-foreground animate-pulse">
      Loading interactive map...
    </div>
  ),
})

type PostStepLocationProps = {
  area: string
  setArea: (value: string) => void
  address: string
  setAddress: (value: string) => void
  latitude: number
  setLatitude: (value: number) => void
  longitude: number
  setLongitude: (value: number) => void
  locationPrecision: "APPROXIMATE" | "EXACT"
  setLocationPrecision: (value: "APPROXIMATE" | "EXACT") => void
  dict?: Dictionary
  lang?: string
  errors?: Record<string, string>
}

const COMMON_AREAS = [
  "Dhanmondi",
  "Mirpur",
  "Banani",
  "Gulshan",
  "Uttara",
  "Bashundhara R/A",
  "Mohakhali",
  "Farmgate",
  "Badda",
  "Khilgaon",
  "Lalmatia",
  "Panthapath",
  "Nilkhet",
]

export function PostStepLocation({
  area,
  setArea,
  address,
  setAddress,
  latitude,
  setLatitude,
  longitude,
  setLongitude,
  locationPrecision,
  setLocationPrecision,
  dict,
  lang = "en",
  errors = {},
}: PostStepLocationProps) {
  const handleMapChange = (lat: number, lng: number, suggestedArea?: string) => {
    setLatitude(lat)
    setLongitude(lng)
    if (suggestedArea && !area) {
      setArea(suggestedArea)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Area & Address */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.areaLabel ?? "Area / Neighborhood"}
            <span className="text-destructive ml-1">*</span>
          </label>
          <Input
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder={dict?.post?.areaPlaceholder ?? "e.g. Dhanmondi, Mirpur 10, Banani"}
            className={cn("h-11 rounded-lg text-sm", errors.area && "border-destructive")}
          />
          {errors.area && <p className="text-xs text-destructive">{errors.area}</p>}

          {/* Area chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {COMMON_AREAS.slice(0, 6).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setArea(item)}
                className="h-6 px-2 rounded text-xs border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.addressLabel ?? "Detailed Address / Landmarks"}
            <span className="text-destructive ml-1">*</span>
          </label>
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={dict?.post?.addressPlaceholder ?? "e.g. House 14, Road 5, Block B"}
            className={cn("h-11 rounded-lg text-sm", errors.address && "border-destructive")}
          />
          {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
          <p className="text-xs text-muted-foreground">
            {dict?.post?.mapPinTip ?? "Include street/road numbers or well-known nearby landmarks."}
          </p>
        </div>
      </div>

      {/* Interactive Leaflet Pin Picker */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <MapPin className="size-4 text-primary" />
          {dict?.post?.mapPinLabel ?? "Pin Location on Map"}
          <span className="text-destructive ml-1">*</span>
        </label>
        <LocationPickerMap
          latitude={latitude}
          longitude={longitude}
          onChange={handleMapChange}
          dict={dict}
          lang={lang}
        />
        {errors.location && <p className="text-xs text-destructive">{errors.location}</p>}
      </div>

      {/* Location Privacy Mode */}
      <div className="flex flex-col gap-2.5 pt-2">
        <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-primary" />
          {dict?.post?.privacyMode ?? "Location Privacy"}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLocationPrecision("APPROXIMATE")}
            className={cn(
              "flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer",
              locationPrecision === "APPROXIMATE"
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-border bg-card hover:bg-muted/40",
            )}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {dict?.post?.privacyApproximate ?? "Approximate Area (Recommended)"}
              </span>
            </div>
            <span className="text-xs text-muted-foreground mt-1">
              {dict?.post?.privacyApproximateDesc ?? "Displays a general neighborhood circle to protect host and resident privacy."}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setLocationPrecision("EXACT")}
            className={cn(
              "flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer",
              locationPrecision === "EXACT"
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-border bg-card hover:bg-muted/40",
            )}
          >
            <div className="flex items-center gap-2">
              <Crosshair className="size-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {dict?.post?.privacyExact ?? "Exact Pinpoint"}
              </span>
            </div>
            <span className="text-xs text-muted-foreground mt-1">
              {dict?.post?.privacyExactDesc ?? "Shows the exact spot on the map for easy navigation."}
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
