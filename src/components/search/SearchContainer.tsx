"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import dynamic from "next/dynamic"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  Search,
  SlidersHorizontal,
  Map as MapIcon,
  List as ListIcon,
  ChevronDown,
  Loader2,
  X,
  MapPin,
  ArrowUpDown,
  Home,
  Check,
  Minus,
  Plus,
} from "lucide-react"
import { ListingCard } from "@/components/feed/ListingCard"
import { FeedSkeleton } from "@/components/feed/FeedSkeleton"
import { FeedEmptyState } from "@/components/feed/FeedEmptyState"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  FilterControls,
  type SearchFilterState,
} from "@/components/search/FilterControls"
import { cn } from "@/lib/utils"
import type {
  AccommodationType,
  ApiResponse,
  GenderPreference,
  ListingCard as ListingCardType,
  SortOption,
  TenantType,
} from "@/types"
import type { Dictionary } from "@/app/[lang]/dictionaries"

// Dynamically import Leaflet map without SSR to avoid window undefined errors
const SearchMap = dynamic(() => import("./SearchMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full min-h-80 items-center justify-center skeleton-shimmer rounded-xl border border-border">
      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-card/80 backdrop-blur-xs px-3 py-1.5 rounded-full border border-border">
        <Loader2 className="size-4 animate-spin text-primary" />
        <span>Loading map...</span>
      </div>
    </div>
  ),
})

type SearchContainerProps = {
  initialListings: ListingCardType[]
  initialTotal: number
  initialHasMore: boolean
  initialFilters: SearchFilterState
  initialSort: SortOption
  lang: string
  dict: Dictionary
}

type DropdownKey = "sort" | "type" | "price" | "gender" | "tenant" | null

const MAX_RENT_SLIDER = 50000
const RENT_STEP = 500
const DHAKA_DEFAULT_COORDS = { lat: 23.8103, lng: 90.4125 }

export function SearchContainer({
  initialListings,
  initialTotal,
  initialHasMore,
  initialFilters,
  initialSort,
  lang,
  dict,
}: SearchContainerProps) {
  const router = useRouter()

  const [listings, setListings] = React.useState<ListingCardType[]>(initialListings)
  const [total, setTotal] = React.useState(initialTotal)
  const [hasMore, setHasMore] = React.useState(initialHasMore)
  const [page, setPage] = React.useState(1)
  const [filters, setFilters] = React.useState<SearchFilterState>(initialFilters)
  const [sort, setSort] = React.useState<SortOption>(initialSort)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = React.useState(false)
  const [mobileView, setMobileView] = React.useState<"list" | "map">("list")
  const [showDesktopMap, setShowDesktopMap] = React.useState(true)
  const [isLoading, setIsLoading] = React.useState(false)
  const [isLoadingMore, setIsLoadingMore] = React.useState(false)
  const [isLocating, setIsLocating] = React.useState(false)
  const [hoveredListingId, setHoveredListingId] = React.useState<string | null>(null)
  const [selectedListing, setSelectedListing] = React.useState<ListingCardType | null>(
    initialListings[0] || null,
  )

  const [activeDropdown, setActiveDropdown] = React.useState<DropdownKey>(null)
  const [popoverPos, setPopoverPos] = React.useState<{ top: number; left: number } | null>(null)
  const [minRentInput, setMinRentInput] = React.useState(initialFilters.minRent || "")
  const [maxRentInput, setMaxRentInput] = React.useState(initialFilters.maxRent || "")
  const [radiusInput, setRadiusInput] = React.useState(initialFilters.radius.toString())

  const dropdownContainerRef = React.useRef<HTMLDivElement>(null)
  const popoverRef = React.useRef<HTMLDivElement>(null)
  const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null)

  const toggleDropdown = (key: Exclude<DropdownKey, null>, triggerEl: HTMLElement) => {
    if (activeDropdown === key) {
      setActiveDropdown(null)
      setPopoverPos(null)
      return
    }
    const rect = triggerEl.getBoundingClientRect()
    const popoverWidth = key === "price" ? 288 : 208
    const clampedLeft = Math.max(16, Math.min(rect.left, window.innerWidth - popoverWidth - 16))
    setPopoverPos({ top: rect.bottom + 6, left: clampedLeft })
    setActiveDropdown(key)
  }

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      const inContainer = dropdownContainerRef.current?.contains(target)
      const inPopover = popoverRef.current?.contains(target)
      if (!inContainer && !inPopover) {
        setActiveDropdown(null)
        setPopoverPos(null)
      }
    }
    if (activeDropdown) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [activeDropdown])

  // Synchronizes filter state to URL query parameters for shareable links
  const syncUrlParams = React.useCallback(
    (currentFilters: SearchFilterState, currentSort: SortOption, currentPage: number) => {
      const params = new URLSearchParams()
      if (currentFilters.q) params.set("q", currentFilters.q)
      if (currentFilters.area) params.set("area", currentFilters.area)
      if (currentFilters.minRent) params.set("minRent", currentFilters.minRent)
      if (currentFilters.maxRent) params.set("maxRent", currentFilters.maxRent)
      if (currentFilters.type) params.set("type", currentFilters.type)
      if (currentFilters.genderPreference) params.set("genderPreference", currentFilters.genderPreference)
      if (currentFilters.tenantType) params.set("tenantType", currentFilters.tenantType)
      if (currentFilters.lat !== undefined && currentFilters.lng !== undefined) {
        params.set("lat", currentFilters.lat.toFixed(6))
        params.set("lng", currentFilters.lng.toFixed(6))
        params.set("radius", currentFilters.radius.toString())
      }
      if (currentSort !== "newest") params.set("sort", currentSort)
      if (currentPage > 1) params.set("page", currentPage.toString())

      const query = params.toString()
      const newUrl = query ? `/${lang}/search?${query}` : `/${lang}/search`
      window.history.replaceState(null, "", newUrl)
    },
    [lang],
  )

  // Executes query to API and refreshes listing cards
  const fetchListings = React.useCallback(
    async (
      currentFilters: SearchFilterState,
      currentSort: SortOption,
      targetPage: number = 1,
      append: boolean = false,
    ) => {
      if (append) {
        setIsLoadingMore(true)
      } else {
        setIsLoading(true)
      }

      try {
        const params = new URLSearchParams()
        if (currentFilters.q) params.set("q", currentFilters.q)
        if (currentFilters.area) params.set("area", currentFilters.area)
        if (currentFilters.minRent) params.set("minRent", currentFilters.minRent)
        if (currentFilters.maxRent) params.set("maxRent", currentFilters.maxRent)
        if (currentFilters.type) params.set("type", currentFilters.type)
        if (currentFilters.genderPreference) params.set("genderPreference", currentFilters.genderPreference)
        if (currentFilters.tenantType) params.set("tenantType", currentFilters.tenantType)
        if (currentFilters.lat !== undefined && currentFilters.lng !== undefined) {
          params.set("lat", currentFilters.lat.toString())
          params.set("lng", currentFilters.lng.toString())
          params.set("radius", currentFilters.radius.toString())
        }
        params.set("sort", currentSort)
        params.set("page", targetPage.toString())
        params.set("limit", "12")

        const res = await fetch(`/api/listings?${params.toString()}`)
        const json = (await res.json()) as ApiResponse<ListingCardType[]>

        if (json.success && json.data) {
          if (append) {
            setListings((prev) => [...prev, ...(json.data || [])])
          } else {
            setListings(json.data)
            setSelectedListing(json.data[0] || null)
          }
          setTotal(json.pagination?.total ?? json.data.length)
          setHasMore(Boolean(json.pagination?.hasMore))
          setPage(targetPage)
        }
      } catch (err) {
        console.error("Failed to query listings", err)
      } finally {
        setIsLoading(false)
        setIsLoadingMore(false)
      }
    },
    [],
  )

  // Debounces text inputs and immediately fetches on discrete filter changes
  const applyFilters = React.useCallback(
    (newFilters: SearchFilterState, newSort: SortOption, immediate: boolean = false) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }

      syncUrlParams(newFilters, newSort, 1)

      if (immediate) {
        void fetchListings(newFilters, newSort, 1, false)
      } else {
        debounceTimerRef.current = setTimeout(() => {
          void fetchListings(newFilters, newSort, 1, false)
        }, 350)
      }
    },
    [fetchListings, syncUrlParams],
  )

  const handleFilterChange = React.useCallback((newFilters: SearchFilterState) => {
    // Only debounce for free-text inputs; apply immediately for discrete selections
    const isTextChange =
      newFilters.q !== filters.q ||
      newFilters.area !== filters.area

    setFilters(newFilters)
    applyFilters(newFilters, sort, !isTextChange)
  }, [filters, sort, applyFilters])

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort)
    setActiveDropdown(null)
    applyFilters(filters, newSort, true)
  }

  const handleResetFilters = () => {
    const resetState: SearchFilterState = {
      q: "",
      area: "",
      minRent: "",
      maxRent: "",
      radius: 3,
      lat: undefined,
      lng: undefined,
      type: undefined,
      genderPreference: undefined,
      tenantType: undefined,
    }
    setFilters(resetState)
    setMinRentInput("")
    setMaxRentInput("")
    setRadiusInput("3")
    setSort("newest")
    setActiveDropdown(null)
    setPopoverPos(null)
    applyFilters(resetState, "newest", true)
  }

  const handleMapCenterChange = (lat: number, lng: number) => {
    const updated = {
      ...filters,
      lat,
      lng,
    }
    setFilters(updated)
    applyFilters(updated, sort, true)
  }

  // Activates geolocation on demand and falls back to Dhaka center if unavailable
  const handleNearMe = () => {
    if (filters.lat !== undefined && filters.lng !== undefined) {
      handleFilterChange({
        ...filters,
        lat: undefined,
        lng: undefined,
      })
      return
    }
    if (!navigator.geolocation) {
      handleFilterChange({
        ...filters,
        lat: DHAKA_DEFAULT_COORDS.lat,
        lng: DHAKA_DEFAULT_COORDS.lng,
        radius: filters.radius || 3,
      })
      return
    }
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false)
        handleFilterChange({
          ...filters,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          radius: filters.radius || 3,
        })
      },
      () => {
        setIsLocating(false)
        handleFilterChange({
          ...filters,
          lat: DHAKA_DEFAULT_COORDS.lat,
          lng: DHAKA_DEFAULT_COORDS.lng,
          radius: filters.radius || 3,
        })
      },
      { timeout: 10000, enableHighAccuracy: true },
    )
  }

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore) return
    const nextPage = page + 1
    syncUrlParams(filters, sort, nextPage)
    void fetchListings(filters, sort, nextPage, true)
  }

  const activeFilterCount = [
    Boolean(filters.q),
    Boolean(filters.area),
    Boolean(filters.minRent || filters.maxRent),
    Boolean(filters.type),
    Boolean(filters.genderPreference),
    Boolean(filters.tenantType),
    filters.lat !== undefined,
  ].filter(Boolean).length

  const sortLabels: Record<SortOption, string> = {
    newest: dict?.search?.sortNewest ?? "Newest",
    nearest: dict?.search?.sortNearest ?? "Nearest",
    lowest_price: dict?.search?.sortLowestPrice ?? "Lowest Price",
    highest_price: dict?.search?.sortHighestPrice ?? "Highest Price",
    available_soonest: dict?.search?.sortAvailableSoonest ?? "Available Soonest",
  }

  const mapCenter: [number, number] | null =
    filters.lat !== undefined && filters.lng !== undefined
      ? [filters.lat, filters.lng]
      : null

  const hasLocation = filters.lat !== undefined && filters.lng !== undefined

  return (
    <div
      ref={dropdownContainerRef}
      className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 md:py-6 flex flex-col gap-4 pb-20 md:pb-6"
    >
      {/* Wireframe Desktop & Mobile Top Bar */}
      <div className="flex items-center gap-3 w-full">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={dict?.search?.placeholder ?? "Search area, road, or college..."}
            value={filters.q}
            onChange={(e) => handleFilterChange({ ...filters, q: e.target.value })}
            className="pl-10 pr-10 h-11 bg-card rounded-xl text-sm border-border"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => handleFilterChange({ ...filters, q: "" })}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* Mobile Filter Button */}
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsFilterSheetOpen(true)}
          className="md:hidden h-11 px-3.5 gap-1.5 shrink-0 rounded-xl"
        >
          <SlidersHorizontal className="size-4 text-primary" />
          {activeFilterCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </Button>

        {/* Desktop Sort Dropdown matching wireframe */}
        <div className="relative hidden md:block">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setActiveDropdown((prev) => (prev === "sort" ? null : "sort"))
            }
            className="h-11 px-4 gap-2 text-xs font-medium rounded-xl border-border bg-card shrink-0"
          >
            <ArrowUpDown className="size-3.5 text-muted-foreground" />
            <span>Sort: {sortLabels[sort]}</span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </Button>

          {activeDropdown === "sort" && (
            <div className="absolute right-0 top-full mt-1.5 z-50 w-48 rounded-xl border border-border bg-popover p-1 shadow-md animate-in fade-in zoom-in-95">
              {(Object.keys(sortLabels) as SortOption[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSortChange(opt)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer",
                    sort === opt
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  <span>{sortLabels[opt]}</span>
                  {sort === opt && <Check className="size-3.5 text-primary" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Desktop Hide/Show Map Toggle matching wireframe */}
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowDesktopMap((prev) => !prev)}
          className="hidden md:flex h-11 px-4 gap-2 text-xs font-medium rounded-xl border-border bg-card shrink-0"
        >
          <MapIcon className="size-4 text-primary" />
          <span>{showDesktopMap ? "Hide Map" : "Show Map"}</span>
        </Button>
      </div>

      {/* Wireframe Horizontal Filter Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none w-full">
        {/* Pinned Location Card matching wireframe */}
        <div
          onClick={handleNearMe}
          className={cn(
            "flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-all shrink-0 cursor-pointer select-none",
            hasLocation
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-card hover:bg-muted/50 text-foreground",
          )}
        >
          <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
            {isLocating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MapPin className="size-4" />
            )}
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold leading-tight">
              {hasLocation ? (filters.area || "Pinned Location") : "Pinned Location"}
            </span>
            <span className="text-xs text-muted-foreground leading-tight">
              {hasLocation ? `${filters.radius} km radius` : "Click map to set center"}
            </span>
          </div>
          {hasLocation && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleFilterChange({ ...filters, lat: undefined, lng: undefined, area: "" })
              }}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Radius stepper & input box matching wireframe Radius [ 2 ] km */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-border bg-card shrink-0 text-xs font-medium h-10">
          <span className="text-muted-foreground font-semibold">Radius</span>
          <button
            type="button"
            aria-label="Decrease radius"
            onClick={() => {
              const next = Math.max(1, filters.radius - 1)
              setRadiusInput(next.toString())
              handleFilterChange({ ...filters, radius: next })
            }}
            className="size-6 flex items-center justify-center rounded-md bg-muted/70 hover:bg-muted text-foreground cursor-pointer"
          >
            <Minus className="size-3" />
          </button>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            aria-label="Search radius in km"
            value={radiusInput}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, "")
              setRadiusInput(cleaned)
              const val = parseInt(cleaned, 10)
              if (!isNaN(val) && val > 0 && val <= 30) {
                handleFilterChange({ ...filters, radius: val })
              }
            }}
            onBlur={() => {
              const val = parseInt(radiusInput, 10)
              const clamped = isNaN(val) || val < 1 ? 1 : Math.min(30, val)
              setRadiusInput(clamped.toString())
              if (clamped !== filters.radius) {
                handleFilterChange({ ...filters, radius: clamped })
              }
            }}
            className="w-7 text-center font-bold text-foreground bg-muted/60 rounded px-1 py-0.5 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label="Increase radius"
            onClick={() => {
              const next = Math.min(30, filters.radius + 1)
              setRadiusInput(next.toString())
              handleFilterChange({ ...filters, radius: next })
            }}
            className="size-6 flex items-center justify-center rounded-md bg-muted/70 hover:bg-muted text-foreground cursor-pointer"
          >
            <Plus className="size-3" />
          </button>
          <span className="text-muted-foreground">km</span>
        </div>

        {/* Type Dropdown Pill matching wireframe */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={(e) => toggleDropdown("type", e.currentTarget)}
            className={cn(
              "flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
              filters.type
                ? "border-primary bg-primary/10 text-primary font-semibold"
                : "border-border bg-card text-foreground hover:bg-muted/50",
            )}
          >
            <span>
              {filters.type
                ? dict?.listing?.types?.[filters.type] ?? filters.type
                : "Type"}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        </div>

        {/* Price Dropdown Pill matching wireframe */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={(e) => toggleDropdown("price", e.currentTarget)}
            className={cn(
              "flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
              filters.minRent || filters.maxRent
                ? "border-primary bg-primary/10 text-primary font-semibold"
                : "border-border bg-card text-foreground hover:bg-muted/50",
            )}
          >
            <span>
              {filters.minRent || filters.maxRent
                ? `৳${filters.minRent || "0"} - ৳${filters.maxRent || "∞"}`
                : "Price"}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        </div>

        {/* Gender Dropdown Pill matching wireframe */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={(e) => toggleDropdown("gender", e.currentTarget)}
            className={cn(
              "flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
              filters.genderPreference
                ? "border-primary bg-primary/10 text-primary font-semibold"
                : "border-border bg-card text-foreground hover:bg-muted/50",
            )}
          >
            <span>
              {filters.genderPreference
                ? dict?.listing?.genders?.[filters.genderPreference] ?? filters.genderPreference
                : "Gender"}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        </div>

        {/* Tenant Dropdown Pill matching wireframe */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={(e) => toggleDropdown("tenant", e.currentTarget)}
            className={cn(
              "flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
              filters.tenantType
                ? "border-primary bg-primary/10 text-primary font-semibold"
                : "border-border bg-card text-foreground hover:bg-muted/50",
            )}
          >
            <span>
              {filters.tenantType
                ? dict?.listing?.tenants?.[filters.tenantType] ?? filters.tenantType
                : "Tenant"}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        </div>

        {/* Portaled Filter Dropdowns so horizontal scroll container never clips them */}
        {typeof document !== "undefined" &&
          activeDropdown &&
          activeDropdown !== "sort" &&
          popoverPos &&
          createPortal(
            <div
              ref={popoverRef}
              style={{ top: popoverPos.top, left: popoverPos.left }}
              className="fixed z-50 rounded-xl border border-border bg-popover p-1 shadow-lg animate-in fade-in zoom-in-95"
            >
              {activeDropdown === "type" && (
                <div className="w-48">
                  {[
                    { label: "All Types", value: undefined },
                    { label: dict?.listing?.types?.SEAT ?? "Seat in Shared Room", value: "SEAT" },
                    { label: dict?.listing?.types?.ROOM ?? "Single Room", value: "ROOM" },
                    { label: dict?.listing?.types?.FLAT ?? "Entire Flat", value: "FLAT" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        handleFilterChange({ ...filters, type: item.value as AccommodationType | undefined })
                        setActiveDropdown(null)
                        setPopoverPos(null)
                      }}
                      className={cn(
                        "flex w-full items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer",
                        filters.type === item.value
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      <span>{item.label}</span>
                      {filters.type === item.value && <Check className="size-3.5 text-primary" />}
                    </button>
                  ))}
                </div>
              )}

              {activeDropdown === "price" && (
                <div className="w-72 p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">Monthly Rent (BDT)</span>
                    <span className="text-xs font-semibold text-primary">
                      ৳{(Number(minRentInput) || 0).toLocaleString()} – ৳{(Number(maxRentInput) || MAX_RENT_SLIDER).toLocaleString()}
                    </span>
                  </div>

                  <Slider
                    min={0}
                    max={MAX_RENT_SLIDER}
                    step={RENT_STEP}
                    value={[
                      Math.max(0, Math.min(MAX_RENT_SLIDER, Number(minRentInput) || 0)),
                      Math.max(0, Math.min(MAX_RENT_SLIDER, Number(maxRentInput) || MAX_RENT_SLIDER)),
                    ]}
                    onValueChange={(values) => {
                      if (!Array.isArray(values) || values.length < 2) return
                      const [nextMin, nextMax] = values
                      setMinRentInput(nextMin > 0 ? String(nextMin) : "")
                      setMaxRentInput(nextMax < MAX_RENT_SLIDER ? String(nextMax) : "")
                    }}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-xs text-muted-foreground block mb-1">Min Rent</span>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0"
                        value={minRentInput}
                        onChange={(e) => setMinRentInput(e.target.value.replace(/\D/g, ""))}
                        className="h-9 text-xs rounded-lg [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block mb-1">Max Rent</span>
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="50000"
                        value={maxRentInput}
                        onChange={(e) => setMaxRentInput(e.target.value.replace(/\D/g, ""))}
                        className="h-9 text-xs rounded-lg [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMinRentInput("")
                        setMaxRentInput("")
                        handleFilterChange({ ...filters, minRent: "", maxRent: "" })
                        setActiveDropdown(null)
                        setPopoverPos(null)
                      }}
                      className="h-8 px-2.5 text-xs text-muted-foreground"
                    >
                      Clear
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        handleFilterChange({ ...filters, minRent: minRentInput, maxRent: maxRentInput })
                        setActiveDropdown(null)
                        setPopoverPos(null)
                      }}
                      className="h-8 px-3 text-xs"
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              )}

              {activeDropdown === "gender" && (
                <div className="w-44">
                  {[
                    { label: "All Genders", value: undefined },
                    { label: dict?.listing?.genders?.MALE ?? "Male Only", value: "MALE" },
                    { label: dict?.listing?.genders?.FEMALE ?? "Female Only", value: "FEMALE" },
                    { label: dict?.listing?.genders?.ANY ?? "Any Gender", value: "ANY" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        handleFilterChange({ ...filters, genderPreference: item.value as GenderPreference | undefined })
                        setActiveDropdown(null)
                        setPopoverPos(null)
                      }}
                      className={cn(
                        "flex w-full items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer",
                        filters.genderPreference === item.value
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      <span>{item.label}</span>
                      {filters.genderPreference === item.value && <Check className="size-3.5 text-primary" />}
                    </button>
                  ))}
                </div>
              )}

              {activeDropdown === "tenant" && (
                <div className="w-48">
                  {[
                    { label: "All Tenants", value: undefined },
                    { label: dict?.listing?.tenants?.BACHELOR ?? "Bachelor / Student", value: "BACHELOR" },
                    { label: dict?.listing?.tenants?.FAMILY ?? "Family", value: "FAMILY" },
                    { label: dict?.listing?.tenants?.ANY ?? "Any Tenant", value: "ANY" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        handleFilterChange({ ...filters, tenantType: item.value as TenantType | undefined })
                        setActiveDropdown(null)
                        setPopoverPos(null)
                      }}
                      className={cn(
                        "flex w-full items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors cursor-pointer",
                        filters.tenantType === item.value
                          ? "bg-accent text-accent-foreground font-semibold"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      <span>{item.label}</span>
                      {filters.tenantType === item.value && <Check className="size-3.5 text-primary" />}
                    </button>
                  ))}
                </div>
              )}
            </div>,
            document.body,
          )}

        {/* Clear all action */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2 shrink-0 ml-1 cursor-pointer"
          >
            {dict?.search?.reset ?? "Clear all"}
          </button>
        )}
      </div>

      {/* Main Split Layout matching Desktop & Mobile wireframe */}
      <div className="flex items-start gap-5 relative w-full">
        {/* Listings Cards Column */}
        <div
          className={cn(
            "flex-1 min-w-0 flex flex-col gap-4",
            mobileView === "map" ? "hidden md:flex" : "flex",
          )}
        >
          {/* Mobile Results Count */}
          <div className="flex md:hidden items-center justify-between pb-1 border-b border-border">
            <span className="text-xs text-muted-foreground">
              {total} places found
            </span>
          </div>

          {/* Results Grid matching wireframe */}
          {isLoading ? (
            <FeedSkeleton />
          ) : listings.length === 0 ? (
            <FeedEmptyState lang={lang} dict={dict} onReset={handleResetFilters} />
          ) : (
            <div
              className={cn(
                "grid grid-cols-1 gap-4",
                showDesktopMap ? "md:grid-cols-2 2xl:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5",
              )}
            >
              {listings.map((listing, idx) => (
                <div
                  key={listing.id}
                  onMouseEnter={() => {
                    setHoveredListingId(listing.id)
                    setSelectedListing(listing)
                  }}
                  onMouseLeave={() => setHoveredListingId(null)}
                >
                  <ListingCard
                    listing={listing}
                    lang={lang}
                    dict={dict}
                    viewMode="grid"
                    enableViewTransition
                    isAboveFold={idx < 4}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {hasMore && !isLoading && (
            <div className="flex justify-center pt-4 pb-8">
              <Button
                variant="outline"
                size="lg"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="min-w-40 gap-2 min-h-11 rounded-xl"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>{dict?.feed?.loading ?? "Loading..."}</span>
                  </>
                ) : (
                  <span>{dict?.feed?.loadMore ?? "Load More"}</span>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Desktop Sticky Interactive Map Panel matching wireframe */}
        {showDesktopMap && (
          <div className="hidden lg:block w-96 lg:w-2/5 xl:w-5/12 2xl:w-1/3 shrink-0 sticky top-20 self-start h-[calc(100vh-8.5rem)] rounded-2xl border border-border overflow-hidden shadow-xs">
            <SearchMap
              key="desktop-map"
              center={mapCenter}
              radiusKm={filters.radius}
              listings={listings}
              onCenterChange={handleMapCenterChange}
              lang={lang}
              dict={dict}
              hoveredListingId={hoveredListingId}
              selectedListingId={selectedListing?.id}
              onSelectListing={(listing) => setSelectedListing(listing)}
            />
          </div>
        )}
      </div>

      {/* Mobile Fullscreen Map View — only mounted when active to prevent Leaflet container conflicts */}
      <div
        className={cn(
          "w-full h-[calc(100vh-12rem)] rounded-2xl border border-border overflow-hidden relative md:hidden",
          mobileView === "map" ? "block animate-feature-in" : "hidden",
        )}
      >
        {mobileView === "map" && (
          <SearchMap
            key="mobile-map"
            center={mapCenter}
            radiusKm={filters.radius}
            listings={listings}
            onCenterChange={handleMapCenterChange}
            lang={lang}
            dict={dict}
            hoveredListingId={hoveredListingId}
            selectedListingId={selectedListing?.id}
            onSelectListing={(listing) => setSelectedListing(listing)}
          />
        )}

        {/* Floating Switch to List View Button on Mobile Map */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400]">
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className="flex items-center gap-2 rounded-full bg-foreground text-background px-4 py-2 text-xs font-bold shadow-xl active:scale-95 transition-transform border border-border cursor-pointer"
          >
            <ListIcon className="size-4" />
            <span>List View</span>
          </button>
        </div>

        {/* Bottom Floating Selected Listing Card on Mobile Map matching wireframe */}
        {selectedListing && (
          <div
            onClick={() => router.push(`/${lang}/listings/${selectedListing.id}`)}
            className="absolute bottom-4 inset-x-4 z-[400] rounded-2xl border border-border bg-card/95 backdrop-blur-md p-3 shadow-xl flex items-center gap-3 cursor-pointer hover:shadow-2xl active:scale-98 transition-all"
          >
            <div className="relative size-16 rounded-xl overflow-hidden bg-muted shrink-0">
              {selectedListing.photos && selectedListing.photos.length > 0 ? (
                <Image
                  src={selectedListing.photos[0].imageUrl}
                  alt={selectedListing.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                  <Home className="size-6" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-bold text-primary">
                  ৳ {selectedListing.monthlyRent.toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">/mo</span>
              </div>
              <h4 className="text-xs font-bold text-foreground truncate mt-0.5">
                {selectedListing.title}
              </h4>
              <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                <MapPin className="size-3 text-muted-foreground shrink-0" />
                <span>{selectedListing.area}</span>
                {selectedListing.distanceKm !== undefined && (
                  <span>· {selectedListing.distanceKm.toFixed(1)} km away</span>
                )}
              </p>
              <span className="inline-block mt-1 text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                Available
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Floating Map View Switcher Button on Mobile List View matching wireframe */}
      {mobileView === "list" && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setMobileView("map")}
            className="flex items-center gap-2 rounded-full bg-foreground text-background px-5 py-2.5 text-xs font-bold shadow-xl active:scale-95 transition-transform border border-border cursor-pointer"
          >
            <MapIcon className="size-4" />
            <span>Map View</span>
          </button>
        </div>
      )}

      {/* Mobile Filter Sheet */}
      <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl p-5">
          <SheetHeader className="p-0 pb-3 border-b border-border">
            <SheetTitle className="text-base font-bold">
              {dict?.search?.filters ?? "Filters"}
            </SheetTitle>
          </SheetHeader>
          <div className="pt-3">
            <FilterControls
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              dict={dict}
              isMobileSheet={true}
              onCloseSheet={() => setIsFilterSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
