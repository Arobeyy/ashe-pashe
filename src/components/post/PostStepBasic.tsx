"use client"

import * as React from "react"
import { Building2, Bed, DoorClosed, Check, Sparkles } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { AccommodationType } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type PostStepBasicProps = {
  title: string
  setTitle: (value: string) => void
  accommodationType: AccommodationType
  setAccommodationType: (value: AccommodationType) => void
  monthlyRent: string
  setMonthlyRent: (value: string) => void
  billsIncluded: boolean
  setBillsIncluded: (value: boolean) => void
  description: string
  setDescription: (value: string) => void
  dict?: Dictionary
  errors?: Record<string, string>
}

const TYPE_OPTIONS: {
  value: AccommodationType
  title: string
  desc: string
  icon: typeof Bed
}[] = [
  {
    value: "SEAT",
    title: "Seat in Shared Room",
    desc: "Single bed space in a shared room for students / bachelors",
    icon: Bed,
  },
  {
    value: "ROOM",
    title: "Single Room",
    desc: "Private room in an apartment with shared common spaces",
    icon: DoorClosed,
  },
  {
    value: "FLAT",
    title: "Entire Flat",
    desc: "Independent multi-room apartment for bachelors or families",
    icon: Building2,
  },
]

const RENT_PRESETS = ["3500", "5000", "7500", "10000", "15000", "22000"]

export function PostStepBasic({
  title,
  setTitle,
  accommodationType,
  setAccommodationType,
  monthlyRent,
  setMonthlyRent,
  billsIncluded,
  setBillsIncluded,
  description,
  setDescription,
  dict,
  errors = {},
}: PostStepBasicProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Accommodation Type */}
      <div className="flex flex-col gap-2.5">
        <label className="text-sm font-semibold text-foreground">
          {dict?.post?.typeLabel ?? "Accommodation Type"}
          <span className="text-destructive ml-1">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {TYPE_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const isSelected = accommodationType === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAccommodationType(opt.value)}
                className={cn(
                  "flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer relative",
                  isSelected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border bg-card hover:bg-muted/50",
                )}
              >
                {isSelected && (
                  <span className="absolute top-3 right-3 flex items-center justify-center size-5 rounded-full bg-primary text-primary-foreground text-xs">
                    <Check className="size-3" />
                  </span>
                )}
                <Icon className={cn("size-6 mb-2", isSelected ? "text-primary" : "text-muted-foreground")} />
                <span className="text-sm font-semibold text-foreground">
                  {opt.value === "SEAT"
                    ? (dict?.listing?.types?.SEAT ?? opt.title)
                    : opt.value === "ROOM"
                      ? (dict?.listing?.types?.ROOM ?? opt.title)
                      : (dict?.listing?.types?.FLAT ?? opt.title)}
                </span>
                <span className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {opt.value === "SEAT"
                    ? (dict?.post?.seatDesc ?? opt.desc)
                    : opt.value === "ROOM"
                      ? (dict?.post?.roomDesc ?? opt.desc)
                      : (dict?.post?.flatDesc ?? opt.desc)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Listing Title */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.titleLabel ?? "Listing Title"}
            <span className="text-destructive ml-1">*</span>
          </label>
          <span className="text-xs text-muted-foreground">{title.length}/100</span>
        </div>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={dict?.post?.titlePlaceholder ?? "e.g. Master Bed with Attached Bath in Dhanmondi 27"}
          maxLength={100}
          className={cn("h-11 rounded-lg text-sm", errors.title && "border-destructive")}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
      </div>

      {/* Monthly Rent & Bills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.rentLabel ?? "Monthly Rent (BDT)"}
            <span className="text-destructive ml-1">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-sm">
              ৳
            </span>
            <Input
              type="number"
              min="0"
              step="100"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              placeholder={dict?.post?.rentPlaceholder ?? "e.g. 8500"}
              className={cn("h-11 pl-8 rounded-lg text-sm font-medium", errors.monthlyRent && "border-destructive")}
            />
          </div>
          {errors.monthlyRent && <p className="text-xs text-destructive">{errors.monthlyRent}</p>}

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs text-muted-foreground mr-1 flex items-center gap-1">
              <Sparkles className="size-3 text-primary" />
            </span>
            {RENT_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setMonthlyRent(p)}
                className="h-6 px-2 rounded text-xs border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                ৳{p}
              </button>
            ))}
          </div>
        </div>

        {/* Bills Included */}
        <div className="flex flex-col justify-start gap-2 sm:pt-7">
          <label
            className={cn(
              "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors",
              billsIncluded
                ? "border-primary bg-primary/5"
                : "border-border bg-card hover:bg-muted/40",
            )}
          >
            <input
              type="checkbox"
              checked={billsIncluded}
              onChange={(e) => setBillsIncluded(e.target.checked)}
              className="mt-0.5 size-4 rounded border-input text-primary accent-primary"
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                {dict?.post?.billsIncluded ?? "Bills Included in Rent"}
              </span>
              <span className="text-xs text-muted-foreground">
                {dict?.post?.billsIncludedDesc ?? "Utilities (Gas, Water, Electricity) are covered in the monthly rent"}
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Description */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-foreground">
            {dict?.post?.descriptionLabel ?? "Description & House Rules"}
            <span className="text-destructive ml-1">*</span>
          </label>
          <span className="text-xs text-muted-foreground">{description.length} chars</span>
        </div>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            dict?.post?.descriptionPlaceholder ??
            "Describe the room/flat, atmosphere, building rules, nearby universities or transit..."
          }
          rows={4}
          className={cn("rounded-lg text-sm resize-y", errors.description && "border-destructive")}
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
      </div>
    </div>
  )
}
