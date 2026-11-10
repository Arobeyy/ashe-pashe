import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getDictionary } from "../dictionaries"
import { getSession } from "@/lib/auth"
import {
  getAdminListings,
  getAdminReports,
  getAdminStats,
} from "@/lib/admin"
import { AdminDashboardContainer } from "@/components/admin/AdminDashboardContainer"

type AdminPageProps = {
  params: Promise<{ lang: string }>
}

// Generates page metadata for the admin moderation dashboard
export async function generateMetadata({
  params,
}: AdminPageProps): Promise<Metadata> {
  const { lang } = await params
  const dict = await getDictionary(lang)
  return {
    title: `${dict?.admin?.title ?? "Admin Dashboard"} | ${dict?.common?.appName ?? "Ashepashe"}`,
    description:
      dict?.admin?.subtitle ??
      "Platform moderation, reports management, and listing review.",
  }
}

// Renders the protected admin dashboard with prefetched stats, reports, and listings
export default async function AdminPage({ params }: AdminPageProps) {
  const { lang } = await params
  const [session, dict] = await Promise.all([
    getSession(),
    getDictionary(lang),
  ])

  if (!session) {
    redirect(`/${lang}/login?from=/${lang}/admin`)
  }

  if (session.role !== "ADMIN") {
    redirect(`/${lang}`)
  }

  const [stats, reportsResult, listingsResult] = await Promise.all([
    getAdminStats(),
    getAdminReports({ status: "OPEN", page: 1, limit: 50 }),
    getAdminListings({ moderationStatus: "ALL", page: 1, limit: 50 }),
  ])

  return (
    <AdminDashboardContainer
      stats={stats}
      initialReports={reportsResult.reports}
      initialReportsTotal={reportsResult.total}
      initialListings={listingsResult.listings}
      initialListingsTotal={listingsResult.total}
      lang={lang}
      dict={dict}
    />
  )
}
