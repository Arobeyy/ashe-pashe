import { Suspense, ViewTransition } from "react"
import type { Metadata } from "next"
import { getDictionary } from "../dictionaries"
import { getListings } from "@/lib/listings"
import { getSession } from "@/lib/auth"
import { SearchContainer } from "@/components/search/SearchContainer"
import SearchLoading from "./loading"
import type { AccommodationType, GenderPreference, SortOption, TenantType } from "@/types"
import type { SearchFilterState } from "@/components/search/FilterControls"

type SearchPageProps = {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

function parseNumber(value: string | string[] | undefined): number | undefined {
  if (!value || Array.isArray(value)) return undefined
  const num = Number(value)
  return isNaN(num) ? undefined : num
}

function parseString(value: string | string[] | undefined): string | undefined {
  if (!value || Array.isArray(value)) return undefined
  return value.trim() || undefined
}

// Generates dynamic search page metadata based on query parameters and language
export async function generateMetadata({
  params,
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const [{ lang }, rawSearchParams] = await Promise.all([params, searchParams])
  const dict = await getDictionary(lang)
  const q = parseString(rawSearchParams.q)
  const area = parseString(rawSearchParams.area)
  const appName = dict.common?.appName ?? "Ashepashe"
  const searchTitle = dict.search?.title ?? "Search Accommodations"

  const queryLabel = q || area
  const title = queryLabel
    ? `${queryLabel} | ${searchTitle} | ${appName}`
    : `${searchTitle} | ${appName}`

  return {
    title,
    description: dict.search?.placeholder ?? "Search student accommodation and rooms by area or university",
  }
}

async function SearchContent({
  lang,
  searchParamsPromise,
}: {
  lang: string
  searchParamsPromise: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [dict, session, rawSearchParams] = await Promise.all([
    getDictionary(lang),
    getSession(),
    searchParamsPromise,
  ])

  const lat = parseNumber(rawSearchParams.lat)
  const lng = parseNumber(rawSearchParams.lng)
  const radius = parseNumber(rawSearchParams.radius) ?? 3.0
  const minRent = parseNumber(rawSearchParams.minRent)
  const maxRent = parseNumber(rawSearchParams.maxRent)
  const type = parseString(rawSearchParams.type) as AccommodationType | undefined
  const genderPreference = parseString(rawSearchParams.genderPreference) as GenderPreference | undefined
  const tenantType = parseString(rawSearchParams.tenantType) as TenantType | undefined
  const q = parseString(rawSearchParams.q)
  const area = parseString(rawSearchParams.area)
  const sort = (parseString(rawSearchParams.sort) as SortOption) || "newest"

  // Directly executes query logic server-side for fast initial SSR render
  const result = await getListings({
    lat,
    lng,
    radius,
    minRent,
    maxRent,
    type,
    genderPreference,
    tenantType,
    q,
    area,
    sort,
    page: 1,
    limit: 12,
    currentUserId: session?.userId,
  })

  const initialFilters: SearchFilterState = {
    q: q || "",
    area: area || "",
    minRent: minRent !== undefined ? minRent.toString() : "",
    maxRent: maxRent !== undefined ? maxRent.toString() : "",
    type,
    genderPreference,
    tenantType,
    radius,
    lat,
    lng,
  }

  return (
    <SearchContainer
      initialListings={result.listings}
      initialTotal={result.total}
      initialHasMore={result.hasMore}
      initialFilters={initialFilters}
      initialSort={sort}
      lang={lang}
      dict={dict}
    />
  )
}

export default async function SearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  const { lang } = await params

  return (
    <div className="flex flex-col flex-1 bg-background font-sans">
      <Suspense
        fallback={
          <ViewTransition exit="slide-down" default="none">
            <SearchLoading />
          </ViewTransition>
        }
      >
        <ViewTransition enter="slide-up" default="none">
          <SearchContent lang={lang} searchParamsPromise={searchParams} />
        </ViewTransition>
      </Suspense>
    </div>
  )
}
