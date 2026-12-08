"use client"

import { useCallback, useEffect, useState } from "react"
import { CalendarDays, Clock3, FileText, IndianRupee, Loader2, Paperclip, Search } from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { BookingReportEditor } from "@/components/admin/booking-report-editor"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/pagination-controls"
import {
  fetchAdminBookings,
  formatFileSize,
  openMedicalHistoryFile,
  updateAdminBookingStatus,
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

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [editingReportId, setEditingReportId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchAdminBookings({
        status: statusFilter,
        booking_type: typeFilter,
        search: search.trim() || undefined,
        page,
        per_page: 12,
      })
      setBookings(res.data)
      setLastPage(res.last_page)
      setTotal(res.total)
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not load bookings.")
    } finally {
      setLoading(false)
    }
  }, [statusFilter, typeFilter, search, page])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBookings()
    }, 200)
    return () => clearTimeout(timer)
  }, [loadBookings])

  async function handleStatusChange(bookingId: number, status: BookingStatus) {
    setUpdatingId(bookingId)
    setFeedback(null)
    try {
      const res = await updateAdminBookingStatus(bookingId, status)
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? res.booking : item))
      )
      setFeedback(`Updated ${res.booking.booking_code} to ${status}.`)
      if (status === "completed") {
        setEditingReportId(bookingId)
      }
    } finally {
      setUpdatingId(null)
    }
  }

  function handleReportSaved(updated: BookingRecord) {
    setBookings((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    )
    setEditingReportId(null)
    setFeedback(`Saved consultation report for ${updated.booking_code}.`)
  }

  return (
    <AdminShell
      description="Manage all guest and registered patient bookings, consultation fees, and attached medical history."
      title="Bookings Management"
    >
      <div className="space-y-5">
        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardContent className="flex flex-wrap items-center gap-3 pt-6">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                className="h-9 pl-9 text-sm"
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search code, name, email, phone, service..."
                value={search}
              />
            </div>

            <select
              aria-label="Filter by status"
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium"
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              value={statusFilter}
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              aria-label="Filter by booking type"
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium"
              onChange={(e) => {
                setTypeFilter(e.target.value)
                setPage(1)
              }}
              value={typeFilter}
            >
              <option value="all">Guest & Registered</option>
              <option value="registered">Registered Users</option>
              <option value="guest">Guest Bookings</option>
            </select>

            <span className="text-xs text-muted-foreground">Total: {total}</span>
          </CardContent>
        </Card>

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
            {feedback}
          </div>
        )}

        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardHeader>
            <CardTitle className="font-serif text-lg text-primary">
              Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-14">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : bookings.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No bookings match the current filters.
              </p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div
                    className="rounded-xl border border-border/80 bg-muted/15 p-4"
                    key={b.id}
                  >
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                      <div className="flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {b.booking_code}
                          </span>
                          <Badge className="capitalize" variant="secondary">
                            {b.booking_type}
                          </Badge>
                          <Badge
                            className={cn("capitalize", statusStyles[b.status])}
                            variant="outline"
                          >
                            {b.status}
                          </Badge>
                          {b.completed_at && (
                            <span className="text-[11px] text-muted-foreground">
                              Completed{" "}
                              {new Date(b.completed_at).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-foreground">
                          {b.guest_name} ·{" "}
                          <span className="font-normal text-primary">
                            {b.service_name}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {b.guest_email} · {b.guest_phone}
                        </p>
                        <p className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="size-3.5" /> {b.appointment_date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3.5" /> {b.appointment_time} ·{" "}
                            {b.consultation_mode}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#f5ebd2] px-2 py-0.5 font-semibold text-[#7d5812]">
                            <IndianRupee className="size-3" />
                            {b.consultation_fee ?? 0}
                            {b.fee_label ? ` (${b.fee_label})` : ""} ·{" "}
                            <span className="capitalize">{b.payment_status || "pending"}</span>
                          </span>
                        </p>
                        {b.notes && (
                          <p className="pt-1 text-xs italic text-muted-foreground">
                            Note: {b.notes}
                          </p>
                        )}
                        {b.medical_history && (
                          <p className="rounded-lg border border-border/70 bg-background/70 px-3 py-2 text-xs text-muted-foreground">
                            <strong className="text-foreground">Patient Medical History:</strong>{" "}
                            {b.medical_history}
                          </p>
                        )}
                        {b.medical_history_files?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {b.medical_history_files.map((file) => (
                              <button
                                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-muted"
                                key={`patient-${file.index}-${file.name}`}
                                onClick={() =>
                                  void openMedicalHistoryFile({
                                    scope: "admin",
                                    bookingId: b.id,
                                    fileIndex: file.index,
                                    fileName: file.name,
                                    fileType: "medical_history",
                                  }).catch(() =>
                                    setFeedback("Could not open medical history file.")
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
                        {(b.admin_report_text || b.admin_report_files?.length > 0) && (
                          <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-950">
                            <p className="font-semibold text-emerald-900">
                              Doctor / Clinic Consultation Report
                            </p>
                            {b.admin_report_text && (
                              <p className="mt-1 whitespace-pre-line">{b.admin_report_text}</p>
                            )}
                            {b.admin_report_files?.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {b.admin_report_files.map((file) => (
                                  <button
                                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-900 hover:bg-emerald-100/60"
                                    key={`admin-report-${file.index}-${file.name}`}
                                    onClick={() =>
                                      void openMedicalHistoryFile({
                                        scope: "admin",
                                        bookingId: b.id,
                                        fileIndex: file.index,
                                        fileName: file.name,
                                        fileType: "admin_report",
                                      }).catch(() =>
                                        setFeedback("Could not open consultation report file.")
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

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          className="h-9 rounded-full px-3 text-xs"
                          onClick={() =>
                            setEditingReportId((curr) => (curr === b.id ? null : b.id))
                          }
                          size="sm"
                          type="button"
                          variant="outline"
                        >
                          <FileText className="size-3.5" />
                          {b.admin_report_text || b.admin_report_files?.length > 0
                            ? "Edit Report"
                            : "Add Report"}
                        </Button>
                        <select
                          aria-label={`Change status for ${b.booking_code}`}
                          className="h-9 rounded-full border border-input bg-background px-3 text-xs font-semibold text-primary"
                          disabled={updatingId === b.id}
                          onChange={(e) =>
                            handleStatusChange(b.id, e.target.value as BookingStatus)
                          }
                          value={b.status}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    {editingReportId === b.id && (
                      <BookingReportEditor
                        booking={b}
                        onCancel={() => setEditingReportId(null)}
                        onSaved={handleReportSaved}
                      />
                    )}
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
      </div>
    </AdminShell>
  )
}
