"use client"

import { useCallback, useEffect, useState } from "react"
import { CalendarDays, Loader2, Mail, Phone, Search, UserCheck, Users } from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/pagination-controls"
import {
  fetchAdminGuests,
  fetchAdminUserDetail,
  fetchAdminUsers,
  toggleAdminUserStatus,
  type AdminUserItem,
  type GuestContactItem,
} from "@/lib/admin"
import type { BookingRecord } from "@/lib/bookings"
import { cn } from "@/lib/utils"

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
  const [selectedUser, setSelectedUser] = useState<{
    user: AdminUserItem
    bookings: BookingRecord[]
  } | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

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
      if (selectedUser?.user.id === userId) {
        setSelectedUser((prev) => (prev ? { ...prev, user: res.user } : null))
      }
    } finally {
      setTogglingId(null)
    }
  }

  async function handleInspectUser(userId: number) {
    setLoadingDetail(true)
    try {
      const detail = await fetchAdminUserDetail(userId)
      setSelectedUser(detail)
    } finally {
      setLoadingDetail(false)
    }
  }

  return (
    <AdminShell
      description="Manage registered OTP users and view guest contacts who booked without logging in."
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

        <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="font-serif text-lg text-primary">
                {tab === "registered" ? "Registered Patients (Email + OTP)" : "Guest Booking Contacts"}
              </CardTitle>
              <CardDescription>
                {tab === "registered"
                  ? "Users who verified via Email + OTP. You can view bookings or enable/disable access."
                  : "Unregistered patients who booked as guests. If they later log in with the same email, their bookings auto-link."}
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
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/15 p-4 text-xs"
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
                            Bookings: <strong>{u.bookings_count}</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            className="h-8 rounded-full text-xs"
                            onClick={() => handleInspectUser(u.id)}
                            size="sm"
                            variant="outline"
                          >
                            View Bookings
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
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-muted/15 p-4 text-xs"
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
                      </div>
                      <div className="text-right text-muted-foreground">
                        <p className="font-semibold text-primary">
                          {g.bookings_count} {g.bookings_count === 1 ? "booking" : "bookings"}
                        </p>
                        <p className="text-[11px]">
                          Last: {new Date(g.last_booking_at).toLocaleDateString()}
                        </p>
                      </div>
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
                User Booking History
              </CardTitle>
              <CardDescription>
                Select a registered user to inspect their consultations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingDetail ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="size-5 animate-spin text-primary" />
                </div>
              ) : !selectedUser ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  Click “View Bookings” on any registered user.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-border bg-muted/20 p-3 text-xs">
                    <p className="font-semibold text-primary">{selectedUser.user.name}</p>
                    <p className="text-muted-foreground">{selectedUser.user.email}</p>
                  </div>
                  {selectedUser.bookings.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No bookings yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedUser.bookings.map((b) => (
                        <div
                          className="rounded-xl border border-border/80 p-3 text-xs"
                          key={b.id}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-semibold text-primary">
                              {b.booking_code}
                            </span>
                            <Badge className="capitalize" variant="outline">
                              {b.status}
                            </Badge>
                          </div>
                          <p className="mt-1 font-medium text-foreground">
                            {b.service_name}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                            <CalendarDays className="size-3.5" /> {b.appointment_date} ·{" "}
                            {b.appointment_time}
                          </p>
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
