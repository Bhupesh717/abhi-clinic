"use client"

import { useCallback, useEffect, useState } from "react"
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  IndianRupee,
  Loader2,
  Mail,
  Paperclip,
  Phone,
  Search,
  UserCheck,
  Users,
} from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { BookingReportEditor } from "@/components/admin/booking-report-editor"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/pagination-controls"
import {
  fetchAdminGuestDetail,
  fetchAdminGuests,
  fetchAdminUserDetail,
  fetchAdminUsers,
  toggleAdminUserStatus,
  type AdminUserItem,
  type GuestContactDetail,
  type GuestContactItem,
  type UserHistorySummary,
} from "@/lib/admin"
import {
  formatFileSize,
  openMedicalHistoryFile,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/bookings"
import { cn } from "@/lib/utils"

const statusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  completed: "bg-sky-100 text-sky-900 border-sky-200",
  cancelled: "bg-rose-100 text-rose-900 border-rose-200",
}

type SelectedPatientHistory =
  | {
      kind: "registered"
      user: AdminUserItem
      summary?: UserHistorySummary
      bookings: BookingRecord[]
    }
  | {
      kind: "guest"
      guest: GuestContactDetail
      summary?: UserHistorySummary
      bookings: BookingRecord[]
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

export default function AdminUsersPage() {
  const [tab, setTab] = useState<"registered" | "guests">("registered")
  const [users, setUsers] = useState<AdminUserItem[]>([])
  const [guests, setGuests] = useState<GuestContactItem[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [selectedHistory, setSelectedHistory] =
    useState<SelectedPatientHistory | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [editingReportId, setEditingReportId] = useState<number | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      if (tab === "registered") {
        const res = await fetchAdminUsers({
          status: statusFilter,
          search: search.trim() || undefined,
          page,
          per_page: 12,
        })
        setUsers(res.data)
        setLastPage(res.last_page)
        setTotal(res.total)
      } else {
        const res = await fetchAdminGuests({
          search: search.trim() || undefined,
          page,
          per_page: 12,
        })
        setGuests(res.data)
        setLastPage(res.last_page)
        setTotal(res.total)
      }
    } catch {
      // handled gracefully
    } finally {
      setLoading(false)
    }
  }, [tab, statusFilter, search, page])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData()
    }, 200)
    return () => clearTimeout(timer)
  }, [loadData])

  async function handleToggle(userId: number) {
    setTogglingId(userId)
    try {
      const res = await toggleAdminUserStatus(userId)
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? res.user : u))
      )
      if (selectedHistory?.kind === "registered" && selectedHistory.user.id === userId) {
        setSelectedHistory({
          ...selectedHistory,
          user: res.user,
        })
      }
    } finally {
      setTogglingId(null)
    }
  }

  async function handleInspectUser(userId: number) {
    setLoadingDetail(true)
    setDetailError(null)
    setEditingReportId(null)
    try {
      const detail = await fetchAdminUserDetail(userId)
      setSelectedHistory({
        kind: "registered",
        user: detail.user,
        summary: detail.summary,
        bookings: detail.bookings,
      })
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Could not load user history.")
    } finally {
      setLoadingDetail(false)
    }
  }

  async function handleInspectGuest(email: string) {
    setLoadingDetail(true)
    setDetailError(null)
    setEditingReportId(null)
    try {
      const detail = await fetchAdminGuestDetail(email)
      setSelectedHistory({
        kind: "guest",
        guest: detail.guest,
        summary: detail.summary,
        bookings: detail.bookings,
      })
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Could not load guest history.")
    } finally {
      setLoadingDetail(false)
    }
  }

  function handleHistoryReportSaved(updated: BookingRecord) {
    setSelectedHistory((prev) => {
      if (!prev) return null
      const nextBookings = prev.bookings.map((b) =>
        b.id === updated.id ? updated : b
      )
      return {
        ...prev,
        bookings: nextBookings,
      }
    })
    setEditingReportId(null)
  }

  const computedSummary = selectedHistory
    ? selectedHistory.summary ?? {
        total_bookings: selectedHistory.bookings.length,
        pending: selectedHistory.bookings.filter((b) => b.status === "pending").length,
        confirmed: selectedHistory.bookings.filter((b) => b.status === "confirmed").length,
        completed: selectedHistory.bookings.filter((b) => b.status === "completed").length,
        cancelled: selectedHistory.bookings.filter((b) => b.status === "cancelled").length,
        total_fee: selectedHistory.bookings
          .filter((b) => b.status !== "cancelled")
          .reduce((sum, b) => sum + (b.consultation_fee ?? 0), 0),
        reports_count: selectedHistory.bookings.filter(
          (b) =>
            b.admin_report_text ||
            (b.admin_report_files?.length ?? 0) > 0 ||
            b.medical_history ||
            (b.medical_history_files?.length ?? 0) > 0
        ).length,
      }
    : null

  return (
    <AdminShell
      description="Manage registered OTP users, guest contacts, and full patient consultation & medical report history."
      title="Users Management"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            <button
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                tab === "registered"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-primary"
              )}
              onClick={() => {
                setTab("registered")
                setPage(1)
              }}
              type="button"
            >
              <UserCheck className="size-3.5" /> Registered Users
            </button>
            <button
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                tab === "guests"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-primary"
              )}
              onClick={() => {
                setTab("guests")
                setPage(1)
              }}
              type="button"
            >
              <Users className="size-3.5" /> Guest Contacts
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                className="h-9 bg-card pl-9 text-xs"
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search name, email, phone..."
                value={search}
              />
            </div>

            {tab === "registered" && (
              <select
                aria-label="Filter user status"
                className="h-9 rounded-lg border border-input bg-card px-3 text-xs font-medium"
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPage(1)
                }}
                value={statusFilter}
              >
                <option value="all">All Users</option>
                <option value="active">Active</option>
                <option value="inactive">Disabled</option>
              </select>
            )}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <Card className="h-fit rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="font-serif text-lg text-primary">
                {tab === "registered" ? "Registered Patients (Email + OTP)" : "Guest Booking Contacts"}
              </CardTitle>
              <CardDescription>
                {tab === "registered"
                  ? "Users who verified via Email + OTP. View full timeline, medical reports, or manage access."
                  : "Unregistered patients who booked as guests. Inspect their full booking & medical history."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="size-6 animate-spin text-primary" />
                </div>
              ) : tab === "registered" ? (
                users.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    No registered users found.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {users.map((u) => (
                      <div
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/15 p-4 text-xs",
                          selectedHistory?.kind === "registered" &&
                            selectedHistory.user.id === u.id &&
                            "border-primary/40 bg-primary/5"
                        )}
                        key={u.id}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-primary">
                              {u.name}
                            </span>
                            <Badge
                              className={
                                u.is_active
                                  ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                                  : "border-rose-200 bg-rose-100 text-rose-900"
                              }
                              variant="outline"
                            >
                              {u.is_active ? "Active" : "Disabled"}
                            </Badge>
                          </div>
                          <p className="flex flex-wrap items-center gap-3 text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Mail className="size-3.5" /> {u.email}
                            </span>
                            {u.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="size-3.5" /> {u.phone}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Bookings: <strong>{u.bookings_count}</strong> · Joined{" "}
                            {new Date(u.created_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            className="h-8 rounded-full text-xs"
                            onClick={() => handleInspectUser(u.id)}
                            size="sm"
                            variant="outline"
                          >
                            Full History
                          </Button>
                          <Button
                            className="h-8 rounded-full text-xs"
                            disabled={togglingId === u.id}
                            onClick={() => handleToggle(u.id)}
                            size="sm"
                            variant={u.is_active ? "outline" : "default"}
                          >
                            {u.is_active ? "Disable" : "Activate"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : guests.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No guest booking contacts found.
                </p>
              ) : (
                <div className="space-y-3">
                  {guests.map((g) => (
                    <div
                      className={cn(
                        "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/15 p-4 text-xs",
                        selectedHistory?.kind === "guest" &&
                          selectedHistory.guest.guest_email === g.guest_email &&
                          "border-primary/40 bg-primary/5"
                      )}
                      key={g.guest_email}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-primary">
                            {g.guest_name}
                          </span>
                          <Badge variant="secondary">Guest</Badge>
                        </div>
                        <p className="flex flex-wrap items-center gap-3 text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="size-3.5" /> {g.guest_email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="size-3.5" /> {g.guest_phone}
                          </span>
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {g.bookings_count} {g.bookings_count === 1 ? "booking" : "bookings"} ·
                          Last:{" "}
                          {new Date(g.last_booking_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <Button
                        className="h-8 rounded-full text-xs"
                        onClick={() => handleInspectGuest(g.guest_email)}
                        size="sm"
                        variant="outline"
                      >
                        Full History
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <PaginationControls
                className="mt-5"
                currentPage={page}
                lastPage={lastPage}
                onPageChange={setPage}
                perPage={12}
                total={total}
              />
            </CardContent>
          </Card>

          <Card className="h-fit rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="font-serif text-lg text-primary">
                Full Patient History & Reports
              </CardTitle>
              <CardDescription>
                Complete timeline of appointments, fees, patient history, and doctor reports.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {detailError && (
                <div className="mb-3 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {detailError}
                </div>
              )}
              {loadingDetail ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="size-5 animate-spin text-primary" />
                </div>
              ) : !selectedHistory ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  Click “Full History” on any registered patient or guest contact.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-border bg-muted/20 p-3.5 text-xs">
                    {selectedHistory.kind === "registered" ? (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-primary">
                            {selectedHistory.user.name}
                          </p>
                          <Badge variant="outline">Registered Patient</Badge>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {selectedHistory.user.email}
                          {selectedHistory.user.phone ? ` · ${selectedHistory.user.phone}` : ""}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Account created: {formatDateTime(selectedHistory.user.created_at)}
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-primary">
                            {selectedHistory.guest.guest_name}
                          </p>
                          <Badge variant="secondary">Guest Contact</Badge>
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          {selectedHistory.guest.guest_email} · {selectedHistory.guest.guest_phone}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          First booking: {formatDateTime(selectedHistory.guest.first_booking_at)}
                        </p>
                      </>
                    )}

                    {computedSummary && (
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/70 pt-3 sm:grid-cols-4">
                        <div className="rounded-lg bg-background p-2 text-center">
                          <p className="text-[10px] uppercase text-muted-foreground">Visits</p>
                          <p className="text-sm font-bold text-primary">
                            {computedSummary.total_bookings}
                          </p>
                        </div>
                        <div className="rounded-lg bg-background p-2 text-center">
                          <p className="text-[10px] uppercase text-muted-foreground">Completed</p>
                          <p className="text-sm font-bold text-sky-700">
                            {computedSummary.completed}
                          </p>
                        </div>
                        <div className="rounded-lg bg-background p-2 text-center">
                          <p className="text-[10px] uppercase text-muted-foreground">Reports</p>
                          <p className="text-sm font-bold text-emerald-700">
                            {computedSummary.reports_count}
                          </p>
                        </div>
                        <div className="rounded-lg bg-background p-2 text-center">
                          <p className="text-[10px] uppercase text-muted-foreground">Total Fee</p>
                          <p className="text-sm font-bold text-[#7d5812]">
                            ₹{computedSummary.total_fee}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {selectedHistory.bookings.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No bookings yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedHistory.bookings.map((b) => (
                        <div
                          className="rounded-xl border border-border/80 bg-muted/10 p-3.5 text-xs"
                          key={b.id}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-primary">
                              {b.booking_code}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#f5ebd2] px-2 py-0.5 font-semibold text-[#7d5812]">
                                <IndianRupee className="size-3" />
                                {b.consultation_fee ?? 0}
                              </span>
                              <Badge
                                className={cn("capitalize", statusStyles[b.status])}
                                variant="outline"
                              >
                                {b.status}
                              </Badge>
                            </div>
                          </div>

                          <p className="mt-1.5 text-sm font-semibold text-foreground">
                            {b.service_name}
                          </p>

                          <div className="mt-1.5 space-y-1 text-muted-foreground">
                            <p className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays className="size-3.5" />
                                Appointment: <strong className="text-foreground">{b.appointment_date}</strong> · {b.appointment_time}
                              </span>
                              <span>({b.consultation_mode})</span>
                            </p>
                            <p className="flex items-center gap-1 text-[11px]">
                              <Clock3 className="size-3" />
                              Booked on: {formatDateTime(b.created_at)}
                            </p>
                            {b.completed_at && (
                              <p className="flex items-center gap-1 text-[11px] text-sky-800">
                                <CheckCircle2 className="size-3" />
                                Completed on: {formatDateTime(b.completed_at)}
                              </p>
                            )}
                          </div>

                          {b.notes && (
                            <p className="mt-2 italic text-muted-foreground">
                              Patient note: {b.notes}
                            </p>
                          )}

                          {(b.medical_history || b.medical_history_files?.length > 0) && (
                            <div className="mt-2 rounded-lg border border-border bg-background/80 p-2.5">
                              <p className="font-semibold text-foreground">
                                Patient Uploaded History
                              </p>
                              {b.medical_history && (
                                <p className="mt-1 whitespace-pre-line text-muted-foreground">
                                  {b.medical_history}
                                </p>
                              )}
                              {b.medical_history_files?.length > 0 && (
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {b.medical_history_files.map((file) => (
                                    <button
                                      className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/30 px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-muted"
                                      key={`hist-${file.index}-${file.name}`}
                                      onClick={() =>
                                        void openMedicalHistoryFile({
                                          scope: "admin",
                                          bookingId: b.id,
                                          fileIndex: file.index,
                                          fileName: file.name,
                                          fileType: "medical_history",
                                        }).catch(() =>
                                          setDetailError("Could not open medical history file.")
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

                          {(b.admin_report_text || b.admin_report_files?.length > 0) && (
                            <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-emerald-950">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold text-emerald-900">
                                  Clinic / Doctor Report
                                </p>
                                {b.report_added_at && (
                                  <span className="text-[10px] text-emerald-800">
                                    Updated: {formatDateTime(b.report_added_at)}
                                  </span>
                                )}
                              </div>
                              {b.admin_report_text && (
                                <p className="mt-1 whitespace-pre-line">
                                  {b.admin_report_text}
                                </p>
                              )}
                              {b.admin_report_files?.length > 0 && (
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {b.admin_report_files.map((file) => (
                                    <button
                                      className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-100/60"
                                      key={`rep-${file.index}-${file.name}`}
                                      onClick={() =>
                                        void openMedicalHistoryFile({
                                          scope: "admin",
                                          bookingId: b.id,
                                          fileIndex: file.index,
                                          fileName: file.name,
                                          fileType: "admin_report",
                                        }).catch(() =>
                                          setDetailError("Could not open clinic report file.")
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

                          <div className="mt-2.5 flex justify-end">
                            <Button
                              className="h-7 rounded-full px-3 text-[11px]"
                              onClick={() =>
                                setEditingReportId((curr) => (curr === b.id ? null : b.id))
                              }
                              size="sm"
                              type="button"
                              variant="outline"
                            >
                              <FileText className="size-3" />
                              {b.admin_report_text || b.admin_report_files?.length > 0
                                ? "Edit Report"
                                : "Add Report"}
                            </Button>
                          </div>

                          {editingReportId === b.id && (
                            <BookingReportEditor
                              booking={b}
                              onCancel={() => setEditingReportId(null)}
                              onSaved={handleHistoryReportSaved}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminShell>
  )
}
