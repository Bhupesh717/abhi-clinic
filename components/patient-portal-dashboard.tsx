"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  IndianRupee,
  Loader2,
  LogOut,
  Mail,
  Paperclip,
  Phone,
  Search,
  User,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/pagination-controls"
import { ApiError } from "@/lib/api"
import {
  fetchCurrentUser,
  logoutUser,
  updateUserProfile,
  type AuthUser,
} from "@/lib/auth"
import {
  cancelMyBooking,
  fetchMyBookings,
  formatFileSize,
  openMedicalHistoryFile,
  type BookingRecord,
  type BookingStatus,
  type MyBookingsSummary,
} from "@/lib/bookings"
import { cn } from "@/lib/utils"

const bookingStatusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  completed: "bg-sky-100 text-sky-900 border-sky-200",
  cancelled: "bg-rose-100 text-rose-900 border-rose-200",
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—"
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function PatientPortalDashboard({
  defaultTab = "bookings",
}: {
  defaultTab?: "bookings" | "profile"
}) {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [initializing, setInitializing] = useState(true)
  const [signingOut, setSigningOut] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const [profileName, setProfileName] = useState("")
  const [profilePhone, setProfilePhone] = useState("")
  const [portalTab, setPortalTab] = useState<"bookings" | "profile">(defaultTab)
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [summary, setSummary] = useState<MyBookingsSummary>({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    reports_count: 0,
  })
  const [bookingPage, setBookingPage] = useState(1)
  const [bookingLastPage, setBookingLastPage] = useState(1)
  const [bookingTotal, setBookingTotal] = useState(0)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [loadingBookings, setLoadingBookings] = useState(false)
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  useEffect(() => {
    setPortalTab(defaultTab)
  }, [defaultTab])

  const loadBookings = useCallback(
    async (pageNum = 1, status = statusFilter, search = searchQuery) => {
      setLoadingBookings(true)
      try {
        const res = await fetchMyBookings(pageNum, 10, { status, search })
        setBookings(res.bookings.data)
        setBookingPage(res.bookings.current_page)
        setBookingLastPage(res.bookings.last_page)
        setBookingTotal(res.bookings.total)
        setSummary(res.summary)
      } catch {
        // ignore initial load error
      } finally {
        setLoadingBookings(false)
      }
    },
    [statusFilter, searchQuery]
  )

  useEffect(() => {
    let active = true
    fetchCurrentUser()
      .then((currentUser) => {
        if (!active) return
        if (!currentUser) {
          router.replace("/login")
          return
        }
        setUser(currentUser)
        setProfileName(currentUser.name)
        setProfilePhone(currentUser.phone || "")
      })
      .finally(() => {
        if (active) setInitializing(false)
      })
    return () => {
      active = false
    }
  }, [router])

  useEffect(() => {
    if (!user) return
    const timer = setTimeout(() => {
      void loadBookings(bookingPage, statusFilter, searchQuery)
    }, 180)
    return () => clearTimeout(timer)
  }, [user, bookingPage, statusFilter, searchQuery, loadBookings])

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setStatusMessage(null)
    setSavingProfile(true)

    try {
      const updated = await updateUserProfile({
        name: profileName.trim(),
        phone: profilePhone.trim() || undefined,
      })
      setUser((prev) => (prev ? { ...prev, ...updated } : updated))
      setStatusMessage("Profile details updated.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update profile.")
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleCancelBooking(bookingId: number) {
    setError(null)
    setStatusMessage(null)
    setCancellingId(bookingId)
    try {
      const res = await cancelMyBooking(bookingId)
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? res.booking : item))
      )
      setStatusMessage("Booking cancelled.")
      void loadBookings(bookingPage, statusFilter, searchQuery)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel booking.")
    } finally {
      setCancellingId(null)
    }
  }

  async function handleLogout() {
    setSigningOut(true)
    await logoutUser()
    router.replace("/login")
  }

  if (initializing || !user) {
    return (
      <section className="container mx-auto flex min-h-[420px] items-center justify-center px-4 py-16">
        <Loader2 className="size-7 animate-spin text-primary" />
      </section>
    )
  }

  return (
    <section className="container mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-[0_20px_60px_-38px_rgba(16,67,51,0.28)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-primary px-6 py-6 text-primary-foreground sm:px-8">
          <div className="flex items-center gap-4">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-[#d8b155]/70">
              <Image
                alt="Dr. Abhishek Family Physician Logo"
                className="object-contain"
                fill
                sizes="56px"
                src="/logo.png"
              />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f0d890]">
                Patient Health Portal
              </p>
              <h1 className="mt-0.5 font-serif text-2xl font-semibold sm:text-3xl">
                Welcome, {user.name}
              </h1>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/80">
                <span>{user.email}</span>
                {user.phone && <span>· {user.phone}</span>}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "rounded-full bg-[#f7f4ea] px-4 text-primary hover:bg-white"
              )}
              href="/booking"
            >
              Book New Visit <ArrowRight className="size-3.5" />
            </Link>
            <Button
              className="rounded-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              disabled={signingOut}
              onClick={handleLogout}
              size="sm"
              variant="outline"
            >
              <LogOut className="size-3.5" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="grid gap-3 border-b border-border bg-muted/20 p-5 sm:grid-cols-2 lg:grid-cols-4 sm:px-8">
          <div className="rounded-xl border border-border/80 bg-card p-4">
            <p className="flex items-center justify-between text-xs text-muted-foreground">
              Total Bookings
              <CalendarCheck2 className="size-4 text-primary" />
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-primary">
              {summary.total}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card p-4">
            <p className="flex items-center justify-between text-xs text-muted-foreground">
              Upcoming / Active
              <Clock3 className="size-4 text-amber-700" />
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-amber-800">
              {summary.pending + summary.confirmed}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card p-4">
            <p className="flex items-center justify-between text-xs text-muted-foreground">
              Completed Visits
              <CheckCircle2 className="size-4 text-sky-700" />
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-sky-800">
              {summary.completed}
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card p-4">
            <p className="flex items-center justify-between text-xs text-muted-foreground">
              Medical Records & Reports
              <FileText className="size-4 text-emerald-700" />
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold text-emerald-800">
              {summary.reports_count}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {statusMessage && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
              {statusMessage}
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="inline-flex rounded-full border border-border bg-muted/50 p-1">
              <button
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  portalTab === "bookings"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => {
                  setPortalTab("bookings")
                  router.replace("/my-bookings")
                }}
                type="button"
              >
                My Bookings & History ({summary.total})
              </button>
              <button
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  portalTab === "profile"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => {
                  setPortalTab("profile")
                  router.replace("/profile")
                }}
                type="button"
              >
                Profile & Account
              </button>
            </div>

            {portalTab === "bookings" && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-56 sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    className="h-9 pl-9 text-xs"
                    onChange={(e) => {
                      setSearchQuery(e.target.value)
                      setBookingPage(1)
                    }}
                    placeholder="Search code or service..."
                    value={searchQuery}
                  />
                </div>
                <select
                  aria-label="Filter my bookings by status"
                  className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium"
                  onChange={(e) => {
                    setStatusFilter(e.target.value)
                    setBookingPage(1)
                  }}
                  value={statusFilter}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            )}
          </div>

          {portalTab === "bookings" ? (
            <div className="mt-6 space-y-4">
              {loadingBookings ? (
                <div className="flex items-center justify-center py-14">
                  <Loader2 className="size-6 animate-spin text-primary" />
                </div>
              ) : bookings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  <p>
                    {statusFilter !== "all" || searchQuery.trim()
                      ? "No consultations match your current filter."
                      : "You don’t have any consultations booked yet."}
                  </p>
                  <Link
                    className={cn(buttonVariants({ size: "sm" }), "mt-4 rounded-full")}
                    href="/booking"
                  >
                    Book Your Consultation
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((item) => (
                    <Card
                      className="rounded-2xl border-border/80 bg-muted/15 shadow-none"
                      key={item.id}
                    >
                      <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-primary">
                              {item.booking_code}
                            </span>
                            <Badge className="capitalize" variant="secondary">
                              {item.booking_type}
                            </Badge>
                            <Badge
                              className={cn("capitalize", bookingStatusStyles[item.status])}
                              variant="outline"
                            >
                              {item.status}
                            </Badge>
                          </div>
                          <CardTitle className="mt-1.5 font-serif text-xl text-primary">
                            {item.service_name}
                          </CardTitle>
                          <CardDescription className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3.5" />
                              Appointment: <strong className="text-foreground">{item.appointment_date}</strong> · {item.appointment_time} IST
                            </span>
                            <span>{item.consultation_mode}</span>
                          </CardDescription>
                        </div>

                        <div className="flex flex-col items-start gap-2 sm:items-end">
                          <div className="inline-flex items-center gap-1 rounded-full border border-[#e3d3aa] bg-[#faf4e4] px-3 py-1 text-xs font-semibold text-[#7d5812]">
                            <IndianRupee className="size-3.5" />
                            {item.consultation_fee ?? 0}
                            {item.fee_label ? ` (${item.fee_label})` : ""} · Pay at clinic
                          </div>
                          {(item.status === "pending" || item.status === "confirmed") && (
                            <Button
                              className="h-7 rounded-full text-[11px] text-destructive hover:text-destructive"
                              disabled={cancellingId === item.id}
                              onClick={() => handleCancelBooking(item.id)}
                              size="sm"
                              type="button"
                              variant="outline"
                            >
                              {cancellingId === item.id ? "Cancelling..." : "Cancel Booking"}
                            </Button>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3 pt-0 text-xs">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl border border-border/70 bg-background px-3.5 py-2 text-[11px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3.5 text-primary" />
                            Booked on: <strong className="text-foreground">{formatDateTime(item.created_at)}</strong>
                          </span>
                          {item.completed_at && (
                            <span className="inline-flex items-center gap-1 text-sky-900">
                              <CheckCircle2 className="size-3.5 text-sky-700" />
                              Completed on: <strong>{formatDateTime(item.completed_at)}</strong>
                            </span>
                          )}
                          {item.report_added_at && (
                            <span className="inline-flex items-center gap-1 text-emerald-900">
                              <FileText className="size-3.5 text-emerald-700" />
                              Report updated: <strong>{formatDateTime(item.report_added_at)}</strong>
                            </span>
                          )}
                        </div>

                        {(item.notes ||
                          item.medical_history ||
                          item.medical_history_files?.length > 0 ||
                          item.admin_report_text ||
                          item.admin_report_files?.length > 0) && (
                          <div className="grid gap-3 md:grid-cols-2">
                            {(item.notes ||
                              item.medical_history ||
                              item.medical_history_files?.length > 0) && (
                              <div className="rounded-xl border border-border bg-background p-3.5">
                                <p className="font-semibold text-primary">
                                  Your Submitted Notes & Past History
                                </p>
                                {item.notes && (
                                  <p className="mt-1.5 text-muted-foreground">
                                    <strong className="text-foreground">Note:</strong> {item.notes}
                                  </p>
                                )}
                                {item.medical_history && (
                                  <p className="mt-1.5 whitespace-pre-line text-muted-foreground">
                                    <strong className="text-foreground">Medical History:</strong>{" "}
                                    {item.medical_history}
                                  </p>
                                )}
                                {item.medical_history_files?.length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {item.medical_history_files.map((file) => (
                                      <button
                                        className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/30 px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-muted"
                                        key={`${file.index}-${file.name}`}
                                        onClick={() =>
                                          void openMedicalHistoryFile({
                                            scope: "user",
                                            bookingId: item.id,
                                            fileIndex: file.index,
                                            fileName: file.name,
                                            fileType: "medical_history",
                                          }).catch(() =>
                                            setError("Could not open medical history file.")
                                          )
                                        }
                                        type="button"
                                      >
                                        <Paperclip className="size-3" />
                                        {file.name} ({formatFileSize(file.size)})
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {(item.admin_report_text ||
                              item.admin_report_files?.length > 0) && (
                              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-emerald-950">
                                <p className="font-semibold text-emerald-900">
                                  Doctor&apos;s Consultation Report
                                </p>
                                {item.admin_report_text && (
                                  <p className="mt-1.5 whitespace-pre-line">
                                    {item.admin_report_text}
                                  </p>
                                )}
                                {item.admin_report_files?.length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {item.admin_report_files.map((file) => (
                                      <button
                                        className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-100/60"
                                        key={`rep-${file.index}-${file.name}`}
                                        onClick={() =>
                                          void openMedicalHistoryFile({
                                            scope: "user",
                                            bookingId: item.id,
                                            fileIndex: file.index,
                                            fileName: file.name,
                                            fileType: "admin_report",
                                          }).catch(() =>
                                            setError("Could not open consultation report file.")
                                          )
                                        }
                                        type="button"
                                      >
                                        <FileText className="size-3" />
                                        {file.name} ({formatFileSize(file.size)})
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}

                  <PaginationControls
                    className="pt-3"
                    currentPage={bookingPage}
                    lastPage={bookingLastPage}
                    onPageChange={(nextPage) => setBookingPage(nextPage)}
                    perPage={10}
                    total={bookingTotal}
                  />
                </div>
              )}
            </div>
          ) : (
            <form className="mt-6 max-w-xl space-y-4" onSubmit={handleProfileSave}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Your Patient Details
              </p>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="profile-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                  <Input className="pl-9" disabled id="profile-email" value={user.email} />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="profile-name">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    id="profile-name"
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Your full name"
                    required
                    value={profileName}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="profile-phone">
                  Mobile / WhatsApp Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    id="profile-phone"
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    value={profilePhone}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  className="rounded-full px-5"
                  disabled={savingProfile}
                  size="sm"
                  type="submit"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" /> Saving...
                    </>
                  ) : (
                    "Save Profile"
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
