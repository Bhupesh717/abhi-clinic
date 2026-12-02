"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  Globe,
  Loader2,
  MousePointerClick,
} from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PaginationControls } from "@/components/ui/pagination-controls"
import {
  fetchAdminAnalyticsOverview,
  type AdminAnalyticsOverviewResponse,
} from "@/lib/analytics"
import { cn } from "@/lib/utils"

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const mins = Math.floor(seconds / 60)
  const rem = seconds % 60
  return `${mins}m ${rem}s`
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState<7 | 28 | 90>(28)
  const [data, setData] = useState<AdminAnalyticsOverviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exitPage, setExitPage] = useState(1)
  const [journeyPage, setJourneyPage] = useState(1)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setExitPage(1)
    setJourneyPage(1)
    fetchAdminAnalyticsOverview(days)
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load analytics.")
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [days])

  const gsc = data?.google_search_console
  const maxFunnelCount = Math.max(1, data?.funnel.stages[0]?.count ?? 1)

  const exitPerPage = 6
  const exitTotal = data?.page_dropoffs.length ?? 0
  const exitLastPage = Math.max(1, Math.ceil(exitTotal / exitPerPage))
  const pagedExits = (data?.page_dropoffs ?? []).slice(
    (exitPage - 1) * exitPerPage,
    exitPage * exitPerPage
  )

  const journeyPerPage = 5
  const journeyTotal = data?.recent_journeys.length ?? 0
  const journeyLastPage = Math.max(1, Math.ceil(journeyTotal / journeyPerPage))
  const pagedJourneys = (data?.recent_journeys ?? []).slice(
    (journeyPage - 1) * journeyPerPage,
    journeyPage * journeyPerPage
  )

  return (
    <AdminShell
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-border bg-background p-0.5">
            {([7, 28, 90] as const).map((d) => (
              <button
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                  days === d
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                )}
                key={d}
                onClick={() => setDays(d)}
                type="button"
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
      }
      description="Google Search Console metrics, booking funnel, page-wise exits, and recent visitor journeys."
      title="Analytics & Drop-Offs"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      ) : error || !data ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error || "Unable to load analytics."}
        </div>
      ) : (
        <div className="space-y-6">
          {/* SECTION 1: Google Search Console */}
          {gsc && !gsc.error && gsc.summary ? (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Google Clicks</CardDescription>
                    <MousePointerClick className="size-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <p className="font-serif text-3xl font-semibold text-primary">
                      {gsc.summary.clicks.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {gsc.site_url}
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Total Impressions</CardDescription>
                    <Eye className="size-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <p className="font-serif text-3xl font-semibold text-primary">
                      {gsc.summary.impressions.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {gsc.date_range?.start} → {gsc.date_range?.end}
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Average CTR</CardDescription>
                    <BarChart3 className="size-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <p className="font-serif text-3xl font-semibold text-primary">
                      {gsc.summary.ctr}%
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Click-through rate from Google
                    </p>
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardDescription>Average Position</CardDescription>
                    <Globe className="size-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <p className="font-serif text-3xl font-semibold text-primary">
                      #{gsc.summary.position}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Avg Google search rank
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardHeader>
                    <CardTitle className="font-serif text-lg text-primary">
                      Top Search Queries (Google Keywords)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(gsc.top_queries?.length ?? 0) === 0 ? (
                      <p className="py-6 text-center text-xs text-muted-foreground">
                        No query data available for this range.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-border text-muted-foreground">
                            <tr>
                              <th className="py-2 pr-3">Query</th>
                              <th className="py-2 px-2 text-right">Clicks</th>
                              <th className="py-2 px-2 text-right">Impr.</th>
                              <th className="py-2 px-2 text-right">CTR</th>
                              <th className="py-2 pl-2 text-right">Pos</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/60">
                            {gsc.top_queries?.map((q) => (
                              <tr key={q.query}>
                                <td className="py-2 pr-3 font-medium text-primary">{q.query}</td>
                                <td className="py-2 px-2 text-right">{q.clicks}</td>
                                <td className="py-2 px-2 text-right">{q.impressions}</td>
                                <td className="py-2 px-2 text-right">{q.ctr}%</td>
                                <td className="py-2 pl-2 text-right">{q.position}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="rounded-2xl border-border bg-card shadow-none">
                  <CardHeader>
                    <CardTitle className="font-serif text-lg text-primary">
                      Top Pages in Google Search
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(gsc.top_pages?.length ?? 0) === 0 ? (
                      <p className="py-6 text-center text-xs text-muted-foreground">
                        No page data available for this range.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-border text-muted-foreground">
                            <tr>
                              <th className="py-2 pr-3">Page URL</th>
                              <th className="py-2 px-2 text-right">Clicks</th>
                              <th className="py-2 px-2 text-right">Impr.</th>
                              <th className="py-2 pl-2 text-right">Pos</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/60">
                            {gsc.top_pages?.map((p) => (
                              <tr key={p.page}>
                                <td className="max-w-[220px] truncate py-2 pr-3 font-mono text-[11px] text-primary">
                                  {p.page}
                                </td>
                                <td className="py-2 px-2 text-right">{p.clicks}</td>
                                <td className="py-2 px-2 text-right">{p.impressions}</td>
                                <td className="py-2 pl-2 text-right">{p.position}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : (
            <Card className="rounded-2xl border-amber-200 bg-amber-50/70 shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-lg text-amber-950">
                  Google Search Console Setup Required
                </CardTitle>
                <CardDescription className="text-amber-900">
                  {gsc?.error ||
                    "Add your verified Property URL and Service Account JSON in Website Settings to fetch live Search Console data."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  className={cn(buttonVariants({ size: "sm" }), "rounded-full")}
                  href="/admin/settings"
                >
                  Configure in Website Settings <ArrowRight className="size-3.5" />
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Booking Funnel & Exact Drop-Off Tracking */}
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="font-serif text-xl text-primary">
                    User Journey & Booking Drop-Off Funnel
                  </CardTitle>
                  <CardDescription>
                    See exactly how many visitors entered each booking step and where they dropped off.
                  </CardDescription>
                </div>
                <Badge className="bg-primary/10 text-primary" variant="secondary">
                  Booking Page → Submit: {data.funnel.booking_conversion_rate}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.funnel.stages.map((stage, idx) => {
                const barWidth = Math.max(
                  4,
                  Math.round((stage.count / maxFunnelCount) * 100)
                )
                return (
                  <div className="space-y-1.5" key={stage.key}>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-primary">
                        {idx + 1}. {stage.label}
                      </span>
                      <div className="flex items-center gap-3">
                        {idx > 0 && stage.dropped_from_previous > 0 && (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800">
                            -{stage.dropped_from_previous} dropped ({stage.drop_off_rate}%)
                          </span>
                        )}
                        <span className="font-mono font-semibold text-foreground">
                          {stage.count} users ({stage.overall_rate}%)
                        </span>
                      </div>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          stage.key === "submitted" ? "bg-emerald-600" : "bg-primary"
                        )}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* SECTION 3: Page-Wise Exit / Drop-Off Table & Recent User Journeys */}
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-lg text-primary">
                  Page-Wise Exits & Engagement
                </CardTitle>
                <CardDescription>
                  Pages where users most frequently leave the website, with avg duration & scroll depth.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.page_dropoffs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    No page exit data recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border text-muted-foreground">
                        <tr>
                          <th className="py-2 pr-3">Page</th>
                          <th className="py-2 px-2 text-right">Views</th>
                          <th className="py-2 px-2 text-right">Exits</th>
                          <th className="py-2 px-2 text-right">Exit %</th>
                          <th className="py-2 px-2 text-right">Avg Time</th>
                          <th className="py-2 pl-2 text-right">Scroll</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {pagedExits.map((row) => (
                          <tr key={row.page_path}>
                            <td className="max-w-[180px] truncate py-2.5 pr-3 font-mono text-[11px] font-medium text-primary">
                              {row.page_path}
                            </td>
                            <td className="py-2.5 px-2 text-right">{row.views}</td>
                            <td className="py-2.5 px-2 text-right font-semibold text-rose-700">
                              {row.exits}
                            </td>
                            <td className="py-2.5 px-2 text-right">{row.exit_rate}%</td>
                            <td className="py-2.5 px-2 text-right">
                              {formatDuration(row.avg_duration_seconds)}
                            </td>
                            <td className="py-2.5 pl-2 text-right">{row.avg_scroll_depth}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <PaginationControls
                  className="mt-4"
                  currentPage={exitPage}
                  lastPage={exitLastPage}
                  onPageChange={setExitPage}
                  perPage={exitPerPage}
                  total={exitTotal}
                />
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-lg text-primary">
                  Recent Visitor Journeys
                </CardTitle>
                <CardDescription>
                  Step-by-step path each visitor took and where they converted or dropped off.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {data.recent_journeys.length === 0 ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    No user journeys recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pagedJourneys.map((journey) => (
                      <div
                        className="rounded-xl border border-border/80 bg-muted/15 p-3.5 text-xs"
                        key={journey.session_id}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            <Badge className="capitalize" variant="secondary">
                              {journey.device_type}
                            </Badge>
                            <span>{journey.source}</span>
                            <span>· {formatDuration(journey.duration_seconds)}</span>
                          </div>
                          <Badge
                            className={
                              journey.converted
                                ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                                : "border-amber-200 bg-amber-100 text-amber-900"
                            }
                            variant="outline"
                          >
                            {journey.converted ? (
                              <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="size-3" /> Converted
                              </span>
                            ) : (
                              journey.outcome
                            )}
                          </Badge>
                        </div>
                        <p className="mt-2 leading-5 text-foreground/85">
                          {journey.steps.join(" → ")}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <PaginationControls
                  className="mt-4"
                  currentPage={journeyPage}
                  lastPage={journeyLastPage}
                  onPageChange={setJourneyPage}
                  perPage={journeyPerPage}
                  total={journeyTotal}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
