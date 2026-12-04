"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  FileText,
  MapPin,
  ListFilter,
  Camera,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Upload,
  Loader2,
  AlertCircle,
  Sparkles,
  Layers,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { PostStepBasic } from "./PostStepBasic"
import { PostStepLocation } from "./PostStepLocation"
import { PostStepDetails } from "./PostStepDetails"
import { PostStepPhotos } from "./PostStepPhotos"
import { PostStepReview } from "./PostStepReview"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { cn } from "@/lib/utils"
import type { AccommodationType, GenderPreference, TenantType } from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

type PostListingContainerProps = {
  lang: string
  dict: Dictionary
}

const STEPS = [
  { step: 1, title: "Basic Info", icon: FileText },
  { step: 2, title: "Location", icon: MapPin },
  { step: 3, title: "Details", icon: ListFilter },
  { step: 4, title: "Photos", icon: Camera },
  { step: 5, title: "Review", icon: CheckCircle },
]

const DRAFT_STORAGE_KEY = "ashepashe_post_draft_v1"

export function PostListingContainer({ lang, dict }: PostListingContainerProps) {
  const router = useRouter()
  const { user, isLoading: isUserLoading } = useCurrentUser()

  const [currentStep, setCurrentStep] = React.useState(1)
  const [viewMode, setViewMode] = React.useState<"wizard" | "single">("wizard")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  // Form State
  const [title, setTitle] = React.useState("")
  const [accommodationType, setAccommodationType] = React.useState<AccommodationType>("ROOM")
  const [monthlyRent, setMonthlyRent] = React.useState("")
  const [billsIncluded, setBillsIncluded] = React.useState(false)
  const [description, setDescription] = React.useState("")

  const [area, setArea] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [latitude, setLatitude] = React.useState(23.7461)
  const [longitude, setLongitude] = React.useState(90.3742)
  const [locationPrecision, setLocationPrecision] = React.useState<"APPROXIMATE" | "EXACT">("APPROXIMATE")

  const [genderPreference, setGenderPreference] = React.useState<GenderPreference | "">("")
  const [tenantType, setTenantType] = React.useState<TenantType | "">("")
  const [facilities, setFacilities] = React.useState<string[]>([])
  const [totalRooms, setTotalRooms] = React.useState("")
  const [totalWashrooms, setTotalWashrooms] = React.useState("")
  const [balconies, setBalconies] = React.useState("")
  const [floorLevel, setFloorLevel] = React.useState("")

  const [photos, setPhotos] = React.useState<string[]>([])
  const [availableFrom, setAvailableFrom] = React.useState(() => {
    return new Date().toISOString().split("T")[0]
  })

  // Load draft from localStorage on mount
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.title) setTitle(parsed.title)
        if (parsed.accommodationType) setAccommodationType(parsed.accommodationType)
        if (parsed.monthlyRent) setMonthlyRent(parsed.monthlyRent)
        if (typeof parsed.billsIncluded === "boolean") setBillsIncluded(parsed.billsIncluded)
        if (parsed.description) setDescription(parsed.description)
        if (parsed.area) setArea(parsed.area)
        if (parsed.address) setAddress(parsed.address)
        if (typeof parsed.latitude === "number") setLatitude(parsed.latitude)
        if (typeof parsed.longitude === "number") setLongitude(parsed.longitude)
        if (parsed.locationPrecision) setLocationPrecision(parsed.locationPrecision)
        if (parsed.genderPreference) setGenderPreference(parsed.genderPreference)
        if (parsed.tenantType) setTenantType(parsed.tenantType)
        if (Array.isArray(parsed.facilities)) setFacilities(parsed.facilities)
        if (parsed.totalRooms) setTotalRooms(parsed.totalRooms)
        if (parsed.totalWashrooms) setTotalWashrooms(parsed.totalWashrooms)
        if (parsed.balconies) setBalconies(parsed.balconies)
        if (parsed.floorLevel) setFloorLevel(parsed.floorLevel)
        if (Array.isArray(parsed.photos)) setPhotos(parsed.photos)
        if (parsed.availableFrom) setAvailableFrom(parsed.availableFrom)
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [])

  // Save draft on change
  React.useEffect(() => {
    try {
      const data = {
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
        photos,
        availableFrom,
      }
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Ignore localStorage errors
    }
  }, [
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
    photos,
    availableFrom,
  ])

  // Validates current step before moving forward
  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {}

    if (stepNumber === 1 || viewMode === "single") {
      if (!title.trim() || title.trim().length < 3) {
        newErrors.title = dict?.post?.validation?.titleRequired ?? "Title must be at least 3 characters"
      }
      const rentNum = Number(monthlyRent)
      if (!monthlyRent || isNaN(rentNum) || rentNum <= 0) {
        newErrors.monthlyRent = dict?.post?.validation?.rentRequired ?? "Please enter a valid monthly rent amount"
      }
      if (!description.trim()) {
        newErrors.description = dict?.post?.validation?.descriptionRequired ?? "Please provide a description"
      }
    }

    if (stepNumber === 2 || viewMode === "single") {
      if (!area.trim()) {
        newErrors.area = dict?.post?.validation?.areaRequired ?? "Area name is required"
      }
      if (!address.trim()) {
        newErrors.address = dict?.post?.validation?.addressRequired ?? "Address is required"
      }
      if (latitude === undefined || longitude === undefined || isNaN(latitude) || isNaN(longitude)) {
        newErrors.location = dict?.post?.validation?.locationRequired ?? "Please set a location on the map"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      window.scrollTo({ top: 0, behavior: "smooth" })
      setCurrentStep((prev) => Math.min(prev + 1, 5))
    }
  }

  const handleBack = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleJumpToStep = (stepNumber: number) => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    setCurrentStep(stepNumber)
  }

  const handleSubmit = async () => {
    setSubmitError(null)

    // Run complete validation
    const isValid = validateStep(1) && validateStep(2)
    if (!isValid) {
      setSubmitError("Please fill in all required fields before publishing")
      return
    }

    setIsSubmitting(true)

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        monthlyRent: Math.round(Number(monthlyRent)),
        billsIncluded: Boolean(billsIncluded),
        area: area.trim(),
        address: address.trim(),
        latitude,
        longitude,
        locationPrecision,
        accommodationType,
        genderPreference: (genderPreference || "ANY") as GenderPreference,
        tenantType: (tenantType || "ANY") as TenantType,
        facilities,
        totalRooms: totalRooms ? Number(totalRooms) : null,
        totalWashrooms: totalWashrooms ? Number(totalWashrooms) : null,
        balconies: balconies ? Number(balconies) : null,
        floorLevel: floorLevel ? Number(floorLevel) : null,
        availableFrom: availableFrom ? new Date(availableFrom).toISOString() : new Date().toISOString(),
        photos: photos.map((url, idx) => ({
          imageUrl: url,
          displayOrder: idx,
        })),
      }

      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to create listing")
      }

      // Clear draft on successful creation
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY)
      } catch {
        // Ignore localStorage errors
      }

      const newId = json.data?.id
      if (newId) {
        router.push(`/${lang}/listings/${newId}`)
      } else {
        router.push(`/${lang}`)
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "An unexpected error occurred")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-16 text-foreground">
      {/* Top Header */}
      <div className="border-b border-border bg-card/60 backdrop-blur-sm sticky top-0 z-30">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href={`/${lang}`}
              className="flex items-center justify-center size-9 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-foreground">
                {dict?.post?.pageTitle ?? "Post an Accommodation"}
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                {dict?.post?.pageSubtitle ?? "Find flatmates, roommates, or tenants easily"}
              </p>
            </div>
          </div>

          {/* Mode Switcher: Wizard vs Single Page View */}
          <div className="flex items-center gap-1 p-1 rounded-xl border border-border bg-muted/30">
            <button
              type="button"
              onClick={() => setViewMode("wizard")}
              className={cn(
                "h-7 px-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                viewMode === "wizard"
                  ? "bg-card text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Step-by-Step
            </button>
            <button
              type="button"
              onClick={() => setViewMode("single")}
              className={cn(
                "h-7 px-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                viewMode === "single"
                  ? "bg-card text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              All-in-One
            </button>
          </div>
        </div>
      </div>

      <div className="w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-4 sm:pt-6">
        {/* Step Stepper Indicator (shown in wizard mode) */}
        {viewMode === "wizard" && (
          <div className="mb-6">
            {/* Desktop step pills */}
            <div className="hidden sm:grid grid-cols-5 gap-2">
              {STEPS.map((s) => {
                const isCompleted = s.step < currentStep
                const isCurrent = s.step === currentStep
                const Icon = s.icon
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => {
                      if (s.step < currentStep) handleJumpToStep(s.step)
                    }}
                    disabled={s.step > currentStep}
                    className={cn(
                      "flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all",
                      isCurrent && "border-primary bg-primary/5 text-primary ring-1 ring-primary",
                      isCompleted && "border-border bg-card text-foreground cursor-pointer hover:bg-muted/40",
                      s.step > currentStep && "border-border/60 bg-muted/20 text-muted-foreground/60 cursor-not-allowed",
                    )}
                  >
                    <div
                      className={cn(
                        "size-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0",
                        isCurrent && "bg-primary text-primary-foreground",
                        isCompleted && "bg-primary/20 text-primary",
                        s.step > currentStep && "bg-muted text-muted-foreground",
                      )}
                    >
                      {isCompleted ? <CheckCircle className="size-4" /> : s.step}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold truncate">{s.title}</span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Mobile progress bar */}
            <div className="sm:hidden flex flex-col gap-2 bg-card p-3 rounded-xl border border-border">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-primary flex items-center gap-1.5">
                  <span>Step {currentStep} of 5:</span>
                  <span className="text-foreground">{STEPS[currentStep - 1].title}</span>
                </span>
                <span className="text-muted-foreground font-mono">{Math.round((currentStep / 5) * 100)}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 rounded-full"
                  style={{ width: `${(currentStep / 5) * 100}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {submitError && (
          <div className="mb-4 flex items-center gap-2.5 p-3.5 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm">
            <AlertCircle className="size-5 shrink-0" />
            <span className="font-medium">{submitError}</span>
          </div>
        )}

        {/* Main Content Area */}
        <Card className="rounded-2xl border-border bg-card shadow-xs">
          <CardHeader className="p-4 sm:p-6 pb-2 sm:pb-4 border-b border-border/60">
            <CardTitle className="text-lg font-bold text-foreground">
              {viewMode === "single"
                ? "Complete Accommodation Listing"
                : currentStep === 1
                  ? (dict?.post?.step1 ?? "1. Basic Info")
                  : currentStep === 2
                    ? (dict?.post?.step2 ?? "2. Location & Pin")
                    : currentStep === 3
                      ? (dict?.post?.step3 ?? "3. Details & Amenities")
                      : currentStep === 4
                        ? (dict?.post?.step4 ?? "4. Photos")
                        : (dict?.post?.step5 ?? "5. Review & Publish")}
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {viewMode === "single"
                ? "Fill in all fields and preview your listing before publishing."
                : currentStep === 1
                  ? "Enter the core pricing and classification of your space."
                  : currentStep === 2
                    ? "Pick your neighborhood and drag the map pin to the exact location."
                    : currentStep === 3
                      ? "Select who can stay and what facilities are included."
                      : currentStep === 4
                        ? "Upload high quality photos of the room, flat, and facilities."
                        : "Review all details and set the available-from date before publishing."}
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            {viewMode === "wizard" ? (
              <div key={`wizard-${currentStep}`} className="animate-feature-in">
                {currentStep === 1 && (
                  <PostStepBasic
                    title={title}
                    setTitle={setTitle}
                    accommodationType={accommodationType}
                    setAccommodationType={setAccommodationType}
                    monthlyRent={monthlyRent}
                    setMonthlyRent={setMonthlyRent}
                    billsIncluded={billsIncluded}
                    setBillsIncluded={setBillsIncluded}
                    description={description}
                    setDescription={setDescription}
                    dict={dict}
                    errors={errors}
                  />
                )}

                {currentStep === 2 && (
                  <PostStepLocation
                    area={area}
                    setArea={setArea}
                    address={address}
                    setAddress={setAddress}
                    latitude={latitude}
                    setLatitude={setLatitude}
                    longitude={longitude}
                    setLongitude={setLongitude}
                    locationPrecision={locationPrecision}
                    setLocationPrecision={setLocationPrecision}
                    dict={dict}
                    lang={lang}
                    errors={errors}
                  />
                )}

                {currentStep === 3 && (
                  <PostStepDetails
                    genderPreference={genderPreference}
                    setGenderPreference={setGenderPreference}
                    tenantType={tenantType}
                    setTenantType={setTenantType}
                    facilities={facilities}
                    setFacilities={setFacilities}
                    totalRooms={totalRooms}
                    setTotalRooms={setTotalRooms}
                    totalWashrooms={totalWashrooms}
                    setTotalWashrooms={setTotalWashrooms}
                    balconies={balconies}
                    setBalconies={setBalconies}
                    floorLevel={floorLevel}
                    setFloorLevel={setFloorLevel}
                    accommodationType={accommodationType}
                    dict={dict}
                  />
                )}

                {currentStep === 4 && (
                  <PostStepPhotos
                    photos={photos}
                    setPhotos={setPhotos}
                    dict={dict}
                  />
                )}

                {currentStep === 5 && (
                  <PostStepReview
                    title={title}
                    accommodationType={accommodationType}
                    monthlyRent={monthlyRent}
                    billsIncluded={billsIncluded}
                    description={description}
                    area={area}
                    address={address}
                    latitude={latitude}
                    longitude={longitude}
                    locationPrecision={locationPrecision}
                    genderPreference={genderPreference}
                    tenantType={tenantType}
                    facilities={facilities}
                    totalRooms={totalRooms}
                    totalWashrooms={totalWashrooms}
                    balconies={balconies}
                    floorLevel={floorLevel}
                    availableFrom={availableFrom}
                    setAvailableFrom={setAvailableFrom}
                    photos={photos}
                    onJumpToStep={handleJumpToStep}
                    dict={dict}
                  />
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-10">
                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
                    <FileText className="size-4" />
                    1. Basic Information
                  </h3>
                  <PostStepBasic
                    title={title}
                    setTitle={setTitle}
                    accommodationType={accommodationType}
                    setAccommodationType={setAccommodationType}
                    monthlyRent={monthlyRent}
                    setMonthlyRent={setMonthlyRent}
                    billsIncluded={billsIncluded}
                    setBillsIncluded={setBillsIncluded}
                    description={description}
                    setDescription={setDescription}
                    dict={dict}
                    errors={errors}
                  />
                </section>

                <hr className="border-border" />

                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
                    <MapPin className="size-4" />
                    2. Location & Map Pin
                  </h3>
                  <PostStepLocation
                    area={area}
                    setArea={setArea}
                    address={address}
                    setAddress={setAddress}
                    latitude={latitude}
                    setLatitude={setLatitude}
                    longitude={longitude}
                    setLongitude={setLongitude}
                    locationPrecision={locationPrecision}
                    setLocationPrecision={setLocationPrecision}
                    dict={dict}
                    lang={lang}
                    errors={errors}
                  />
                </section>

                <hr className="border-border" />

                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
                    <ListFilter className="size-4" />
                    3. Details & Facilities
                  </h3>
                  <PostStepDetails
                    genderPreference={genderPreference}
                    setGenderPreference={setGenderPreference}
                    tenantType={tenantType}
                    setTenantType={setTenantType}
                    facilities={facilities}
                    setFacilities={setFacilities}
                    totalRooms={totalRooms}
                    setTotalRooms={setTotalRooms}
                    totalWashrooms={totalWashrooms}
                    setTotalWashrooms={setTotalWashrooms}
                    balconies={balconies}
                    setBalconies={setBalconies}
                    floorLevel={floorLevel}
                    setFloorLevel={setFloorLevel}
                    accommodationType={accommodationType}
                    dict={dict}
                  />
                </section>

                <hr className="border-border" />

                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
                    <Camera className="size-4" />
                    4. Photos
                  </h3>
                  <PostStepPhotos
                    photos={photos}
                    setPhotos={setPhotos}
                    dict={dict}
                  />
                </section>

                <hr className="border-border" />

                <section className="flex flex-col gap-3">
                  <h3 className="text-sm font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
                    <CheckCircle className="size-4" />
                    5. Review & Publish
                  </h3>
                  <PostStepReview
                    title={title}
                    accommodationType={accommodationType}
                    monthlyRent={monthlyRent}
                    billsIncluded={billsIncluded}
                    description={description}
                    area={area}
                    address={address}
                    latitude={latitude}
                    longitude={longitude}
                    locationPrecision={locationPrecision}
                    genderPreference={genderPreference}
                    tenantType={tenantType}
                    facilities={facilities}
                    totalRooms={totalRooms}
                    totalWashrooms={totalWashrooms}
                    balconies={balconies}
                    floorLevel={floorLevel}
                    availableFrom={availableFrom}
                    setAvailableFrom={setAvailableFrom}
                    photos={photos}
                    onJumpToStep={handleJumpToStep}
                    dict={dict}
                  />
                </section>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Controls (Desktop bottom inside page) */}
        <div className="mt-6 hidden md:flex items-center justify-between">
          {viewMode === "wizard" && currentStep > 1 ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleBack}
              disabled={isSubmitting}
              className="gap-2 h-11 px-5 rounded-xl text-sm"
            >
              <ArrowLeft className="size-4" />
              {dict?.post?.back ?? "Back"}
            </Button>
          ) : (
            <div />
          )}

          {viewMode === "wizard" && currentStep < 5 ? (
            <Button
              type="button"
              size="lg"
              onClick={handleNext}
              className="gap-2 h-11 px-6 rounded-xl text-sm font-semibold"
            >
              {dict?.post?.next ?? "Continue"}
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="gap-2 h-11 px-8 rounded-xl text-sm font-semibold bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {dict?.post?.publishing ?? "Publishing..."}
                </>
              ) : (
                <>
                  <Upload className="size-4" />
                  {dict?.post?.publishButton ?? "Publish Listing"}
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Fixed Bottom Action Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-20 border-t border-border bg-card/95 backdrop-blur-md px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between gap-3 w-full">
          {viewMode === "wizard" && currentStep > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={isSubmitting}
              className="h-11 px-4 rounded-xl text-sm shrink-0"
            >
              <ArrowLeft className="size-4" />
            </Button>
          )}

          {viewMode === "wizard" && currentStep < 5 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="flex-1 h-11 rounded-xl text-sm font-semibold gap-1.5 shadow-sm"
            >
              {dict?.post?.next ?? "Continue"}
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 h-11 rounded-xl text-sm font-semibold gap-2 bg-primary text-primary-foreground shadow-md"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {dict?.post?.publishing ?? "Publishing..."}
                </>
              ) : (
                <>
                  <Upload className="size-4" />
                  {dict?.post?.publishButton ?? "Publish Listing"}
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
