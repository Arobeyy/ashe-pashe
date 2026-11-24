"use client"

import * as React from "react"
import { Users, User, HeartHandshake, Plus, X, Building, Check } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { AccommodationType, GenderPreference, TenantType } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type PostStepDetailsProps = {
  genderPreference: GenderPreference | ""
  setGenderPreference: (value: GenderPreference | "") => void
  tenantType: TenantType | ""
  setTenantType: (value: TenantType | "") => void
  facilities: string[]
  setFacilities: React.Dispatch<React.SetStateAction<string[]>>
  totalRooms: string
  setTotalRooms: (value: string) => void
  totalWashrooms: string
  setTotalWashrooms: (value: string) => void
  balconies: string
  setBalconies: (value: string) => void
  floorLevel: string
  setFloorLevel: (value: string) => void
  accommodationType: AccommodationType
  dict?: Dictionary
}

const PRESET_FACILITIES = [
  "WiFi",
  "Attached Washroom",
  "Balcony",
  "Lift / Elevator",
  "Generator / IPS",
  "Kitchen Access",
  "Gas Supply",
  "CCTV Security",
  "Meal System",
  "Refrigerator",
  "Filtered Water",
  "Cleaning Service",
  "Security Guard",
  "Rooftop Access",
]

const GENDER_OPTIONS: { value: GenderPreference; label: string; icon: typeof User }[] = [
  { value: "MALE", label: "Male Only", icon: User },
  { value: "FEMALE", label: "Female Only", icon: User },
  { value: "ANY", label: "Any Gender", icon: Users },
]

const TENANT_OPTIONS: { value: TenantType; label: string; icon: typeof User }[] = [
  { value: "BACHELOR", label: "Bachelor / Student", icon: User },
  { value: "FAMILY", label: "Family", icon: Users },
  { value: "ANY", label: "Any Tenant", icon: HeartHandshake },
]

export function PostStepDetails({
  genderPreference,
  setGenderPreference,
  tenantType,
  setTenantType,
  facilities,
  setFacilities,
  totalRooms,
  setTotalRooms,
  totalWashrooms,
  setTotalWashrooms,
  balconies,
  setBalconies,
  floorLevel,
  setFloorLevel,
  accommodationType,
  dict,
}: PostStepDetailsProps) {
  const [customTag, setCustomTag] = React.useState("")

  const toggleFacility = (facility: string) => {
    setFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility],
    )
  }

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = customTag.trim()
    if (!trimmed) return
    if (!facilities.includes(trimmed)) {
      setFacilities((prev) => [...prev, trimmed])
    }
    setCustomTag("")
  }

  const removeFacility = (facility: string) => {
    setFacilities((prev) => prev.filter((f) => f !== facility))
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Gender & Tenant Preferences */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Gender Preference */}
        <div className="flex flex-col gap-2.5">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.genderPrefLabel ?? "Gender Preference"}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {GENDER_OPTIONS.map((opt) => {
              const isSelected = genderPreference === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGenderPreference(opt.value)}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground font-semibold"
                      : "border-border bg-card text-foreground hover:bg-muted/50",
                  )}
                >
                  <opt.icon className="size-4 mb-1" />
                  <span className="text-xs">
                    {opt.value === "MALE"
                      ? (dict?.listing?.genders?.MALE ?? opt.label)
                      : opt.value === "FEMALE"
                        ? (dict?.listing?.genders?.FEMALE ?? opt.label)
                        : (dict?.listing?.genders?.ANY ?? opt.label)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tenant Preference */}
        <div className="flex flex-col gap-2.5">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.tenantTypeLabel ?? "Tenant Preference"}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {TENANT_OPTIONS.map((opt) => {
              const isSelected = tenantType === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTenantType(opt.value)}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground font-semibold"
                      : "border-border bg-card text-foreground hover:bg-muted/50",
                  )}
                >
                  <opt.icon className="size-4 mb-1" />
                  <span className="text-xs">
                    {opt.value === "BACHELOR"
                      ? (dict?.listing?.tenants?.BACHELOR ?? opt.label)
                      : opt.value === "FAMILY"
                        ? (dict?.listing?.tenants?.FAMILY ?? opt.label)
                        : (dict?.listing?.tenants?.ANY ?? opt.label)}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Facilities & Amenities */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold text-foreground">
          {dict?.post?.facilitiesLabel ?? "Facilities & Amenities"}
        </label>

        {/* Preset chips */}
        <div className="flex flex-wrap gap-2">
          {PRESET_FACILITIES.map((facility) => {
            const isSelected = facilities.includes(facility)
            return (
              <button
                key={facility}
                type="button"
                onClick={() => toggleFacility(facility)}
                className={cn(
                  "flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-border hover:bg-muted",
                )}
              >
                {isSelected && <Check className="size-3" />}
                {facility}
              </button>
            )
          })}
        </div>

        {/* Custom facility input */}
        <form onSubmit={handleAddCustomTag} className="flex items-center gap-2 max-w-sm pt-1">
          <Input
            value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            placeholder={dict?.post?.customFacilityPlaceholder ?? "Add custom amenity..."}
            className="h-9 rounded-lg text-xs"
          />
          <Button type="submit" variant="secondary" size="sm" className="h-9 text-xs rounded-lg gap-1">
            <Plus className="size-3.5" />
            {dict?.post?.addFacility ?? "Add"}
          </Button>
        </form>

        {/* Selected custom tags preview */}
        {facilities.filter((f) => !PRESET_FACILITIES.includes(f)).length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {facilities
              .filter((f) => !PRESET_FACILITIES.includes(f))
              .map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="gap-1 px-2.5 py-1 text-xs rounded-full border border-border"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeFacility(tag)}
                    className="hover:text-destructive cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
          </div>
        )}
      </div>

      {/* Flat Information Table / Grid */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building className="size-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {dict?.post?.flatInfoTitle ?? "Flat / Space Information"}
            </span>
          </div>
          {accommodationType === "FLAT" && (
            <Badge variant="outline" className="text-xs">
              Recommended for flats
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground font-medium">
              {dict?.post?.roomsLabel ?? "Total Rooms"}
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={totalRooms}
              onChange={(e) => setTotalRooms(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 3"
              className="h-10 rounded-lg text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground font-medium">
              {dict?.post?.washroomsLabel ?? "Total Washrooms"}
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={totalWashrooms}
              onChange={(e) => setTotalWashrooms(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 2"
              className="h-10 rounded-lg text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground font-medium">
              {dict?.post?.balconiesLabel ?? "Balconies"}
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={balconies}
              onChange={(e) => setBalconies(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 1"
              className="h-10 rounded-lg text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-muted-foreground font-medium">
              {dict?.post?.floorLabel ?? "Floor Level"}
            </label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={floorLevel}
              onChange={(e) => setFloorLevel(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 4"
              className="h-10 rounded-lg text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
