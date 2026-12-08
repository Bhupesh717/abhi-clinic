"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  FileText,
  Globe,
  Loader2,
  UserCheck,
  Users,
} from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchAdminDashboard, type DashboardStatsResponse } from "@/lib/admin"
import type { BookingStatus } from "@/lib/bookings"
import { cn } from "@/lib/utils"

const statusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  completed: "bg-sky-100 text-sky-900 border-sky-200",
  cancelled: "bg-rose-100 text-rose-900 border-rose-200",
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAdminDashboard()
      .then(setData)
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load dashboard.")
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <AdminShell
      actions={
        <Link className={cn(buttonVariants({ size: "sm" }), "rounded-full")} href="/admin/blogs/new">
          + New Blog Post
        </Link>
      }
      description="Overview of bookings, guest & registered users, blogs, and SEO pages."
      title="Dashboard"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      ) : error || !data ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error || "Unable to load dashboard data."}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Total Bookings</CardDescription>
                <CalendarCheck2 className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="font-serif text-3xl font-semibold text-primary">
                  {data.stats.bookings.total}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {data.stats.bookings.pending} pending · {data.stats.bookings.confirmed} confirmed
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Registered & Guest Users</CardDescription>
                <Users className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="font-serif text-3xl font-semibold text-primary">
                  {data.stats.users.registered + data.stats.users.guest_contacts}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {data.stats.users.registered} registered · {data.stats.users.guest_contacts} guest contacts
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Health Journal Blogs</CardDescription>
                <FileText className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="font-serif text-3xl font-semibold text-primary">
                  {data.stats.blogs.published + data.stats.blogs.draft}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {data.stats.blogs.published} published · {data.stats.blogs.draft} drafts
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>Managed SEO Pages</CardDescription>
                <Globe className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                <p className="font-serif text-3xl font-semibold text-primary">
                  {data.stats.seo_pages}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Page-wise meta & OG tags active
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Breakdown & Quick Actions */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-lg text-primary">
                  Booking Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Registered Bookings</span>
                  <span className="font-semibold text-primary">
                    {data.stats.bookings.registered}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Guest Bookings</span>
                  <span className="font-semibold text-primary">
                    {data.stats.bookings.guest}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2">
                  <span className="text-muted-foreground">Completed</span>
                  <span className="font-semibold">{data.stats.bookings.completed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Cancelled</span>
                  <span className="font-semibold">{data.stats.bookings.cancelled}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-serif text-lg text-primary">
                    Recent Bookings
                  </CardTitle>
                  <CardDescription>Latest guest & registered consultation requests</CardDescription>
                </div>
                <Link
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  href="/admin/bookings"
                >
                  View all <ArrowRight className="size-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                {data.recent_bookings.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No bookings received yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.recent_bookings.map((b) => (
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/20 px-4 py-3 text-xs"
                        key={b.id}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-primary">
                              {b.booking_code}
                            </span>
                            <Badge className="capitalize" variant="secondary">
                              {b.booking_type}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm font-medium text-foreground">
                            {b.guest_name} — {b.service_name}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-muted-foreground">
                            <Clock3 className="size-3.5" />
                            <span>
                              {b.appointment_date} · {b.appointment_time} · {b.consultation_mode}
                            </span>
                            <span className="rounded-full bg-[#f5ebd2] px-2 py-0.5 text-[11px] font-semibold text-[#7d5812]">
                              ₹{b.consultation_fee ?? 0}
                            </span>
                          </p>
                        </div>
                        <Badge
                          className={cn("capitalize", statusStyles[b.status])}
                          variant="outline"
                        >
                          {b.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              href="/admin/users"
            >
              <div className="flex items-center gap-3">
                <UserCheck className="size-5 text-primary" />
                <div>
                  <p className="font-semibold text-primary">Manage Users</p>
                  <p className="text-xs text-muted-foreground">
                    Registered accounts & guest contacts
                  </p>
                </div>
              </div>
              <ArrowRight className="size-4 text-primary" />
            </Link>

            <Link
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              href="/admin/seo"
            >
              <div className="flex items-center gap-3">
                <Globe className="size-5 text-primary" />
                <div>
                  <p className="font-semibold text-primary">Page-Wise SEO</p>
                  <p className="text-xs text-muted-foreground">
                    Edit meta titles, descriptions & OG tags
                  </p>
                </div>
              </div>
              <ArrowRight className="size-4 text-primary" />
            </Link>

            <Link
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              href="/admin/settings"
            >
              <div className="flex items-center gap-3">
                <FileText className="size-5 text-primary" />
                <div>
                  <p className="font-semibold text-primary">Website Settings</p>
                  <p className="text-xs text-muted-foreground">
                    Clinic contact, timings, branding & social
                  </p>
                </div>
              </div>
              <ArrowRight className="size-4 text-primary" />
            </Link>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
