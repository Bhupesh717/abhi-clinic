"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  IndianRupee,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Paperclip,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/pagination-controls"
import { ApiError } from "@/lib/api"
import {
  fetchCurrentUser,
  logoutUser,
  sendUserOtp,
  updateUserProfile,
  verifyUserOtp,
  type AuthUser,
} from "@/lib/auth"
import {
  cancelMyBooking,
  fetchMyBookings,
  formatFileSize,
  openMedicalHistoryFile,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/bookings"
import { cn } from "@/lib/utils"

const bookingStatusStyles: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  completed: "bg-sky-100 text-sky-900 border-sky-200",
  cancelled: "bg-rose-100 text-rose-900 border-rose-200",
}

export function LoginPortal() {
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [devOtp, setDevOtp] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)

  const [user, setUser] = useState<AuthUser | null>(null)
  const [linkedCount, setLinkedCount] = useState(0)
  const [initializing, setInitializing] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const [profileName, setProfileName] = useState("")
  const [profilePhone, setProfilePhone] = useState("")
  const [portalTab, setPortalTab] = useState<"bookings" | "profile">("bookings")
  const [bookings, setBookings] = useState<BookingRecord[]>([])
  const [bookingPage, setBookingPage] = useState(1)
  const [bookingLastPage, setBookingLastPage] = useState(1)
  const [bookingTotal, setBookingTotal] = useState(0)
  const [loadingBookings, setLoadingBookings] = useState(false)
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  async function loadBookings(pageNum = 1) {
    setLoadingBookings(true)
    try {
      const res = await fetchMyBookings(pageNum, 6)
      setBookings(res.data)
      setBookingPage(res.current_page)
      setBookingLastPage(res.last_page)
      setBookingTotal(res.total)
    } catch {
      // ignore initial load error
    } finally {
      setLoadingBookings(false)
    }
  }

  useEffect(() => {
    let active = true
    fetchCurrentUser()
      .then((currentUser) => {
        if (!active) return
        if (currentUser) {
          setUser(currentUser)
          setProfileName(currentUser.name)
          setProfilePhone(currentUser.phone || "")
          loadBookings()
        }
      })
      .finally(() => {
        if (active) setInitializing(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setTimeout(() => setResendCooldown((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendCooldown])

  async function handleSendOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setStatusMessage(null)
    setSubmitting(true)

    try {
      const res = await sendUserOtp(email.trim())
      setStep("otp")
      setDevOtp(res.dev_otp ?? null)
      setResendCooldown(30)
      setStatusMessage(res.message)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send OTP. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResendOtp() {
    if (resendCooldown > 0 || submitting) return
    setError(null)
    setStatusMessage(null)
    setSubmitting(true)

    try {
      const res = await sendUserOtp(email.trim())
      setDevOtp(res.dev_otp ?? null)
      setResendCooldown(30)
      setStatusMessage("A new 6-digit OTP has been sent to your email.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not resend OTP.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setStatusMessage(null)
    setSubmitting(true)

    try {
      const res = await verifyUserOtp({
        email: email.trim(),
        otp: otp.trim(),
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
      })
      setUser(res.user)
      setProfileName(res.user.name)
      setProfilePhone(res.user.phone || "")
      setLinkedCount(res.linked_bookings_count || 0)
      setOtp("")
      setDevOtp(null)
      loadBookings()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid or expired OTP.")
    } finally {
      setSubmitting(false)
    }
  }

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
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel booking.")
    } finally {
      setCancellingId(null)
    }
  }

  async function handleLogout() {
    setSubmitting(true)
    await logoutUser()
    setUser(null)
    setBookings([])
    setStep("email")
    setLinkedCount(0)
    setStatusMessage(null)
    setError(null)
    setSubmitting(false)
  }

  return (
    <section className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-border/80 bg-card shadow-[0_24px_70px_-38px_rgba(16,67,51,0.3)] lg:grid-cols-[0.92fr_1.08fr]">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between bg-primary p-8 text-primary-foreground sm:p-10">
          <div>
            <div className="flex items-center gap-3.5">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-[#d8b155]/60">
                <Image
                  alt="Dr. Abhishek Family Physician Logo"
                  className="object-contain"
                  fill
                  sizes="56px"
                  src="/logo.png"
                />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold">
                  Dr. Abhishek Family Clinic
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#f0d890]">
                  Patient Portal
                </p>
              </div>
            </div>

            <h1 className="mt-8 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              Manage your clinic visits in one calm space.
            </h1>
            <p className="mt-4 text-sm leading-6 text-white/80">
              Sign in quickly using a one-time verification code sent to your email.
              Any previous guest bookings made with the same email will automatically
              link to your account.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-white/85">
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 text-[#f0d890]" />
              Review confirmed in-clinic & online slots
            </p>
            <p className="flex items-center gap-2">
              <UserCheck className="size-4 text-[#f0d890]" />
              Passwordless Email + OTP sign-in
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-[#f0d890]" />
              Auto-syncs past guest bookings by email
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10">
          {initializing ? (
            <div className="flex h-full min-h-[320px] items-center justify-center">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : user ? (
            <div className="flex h-full flex-col justify-center">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="size-6" />
                  </span>
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-primary">
                      Welcome, {user.name}
                    </h2>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <Button
                  className="rounded-full"
                  disabled={submitting}
                  onClick={handleLogout}
                  size="sm"
                  variant="outline"
                >
                  <LogOut className="size-3.5" />
                  Sign Out
                </Button>
              </div>

              {linkedCount > 0 && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  We found and linked <strong>{linkedCount}</strong> previous guest{" "}
                  {linkedCount === 1 ? "booking" : "bookings"} matching your email address.
                </div>
              )}

              {statusMessage && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
                  {statusMessage}
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
                  {error}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <div className="inline-flex rounded-full border border-border bg-muted/50 p-1">
                  <button
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                      portalTab === "bookings"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-primary"
                    )}
                    onClick={() => setPortalTab("bookings")}
                    type="button"
                  >
                    My Bookings ({bookingTotal})
                  </button>
                  <button
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                      portalTab === "profile"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-primary"
                    )}
                    onClick={() => setPortalTab("profile")}
                    type="button"
                  >
                    Profile
                  </button>
                </div>
                <Link
                  className={cn(buttonVariants({ size: "sm" }), "rounded-full px-4")}
                  href="/booking"
                >
                  New Booking <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {portalTab === "bookings" ? (
                <div className="mt-5 space-y-3">
                  {loadingBookings ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="size-5 animate-spin text-primary" />
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                      <p>You don’t have any consultations booked yet.</p>
                      <Link
                        className={cn(buttonVariants({ size: "sm" }), "mt-4 rounded-full")}
                        href="/booking"
                      >
                        Book Your First Consultation
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bookings.map((item) => (
                        <div
                          className="rounded-xl border border-border bg-muted/20 p-4 text-xs"
                          key={item.id}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                                {item.booking_code}
                              </span>
                              <p className="mt-0.5 text-sm font-semibold text-primary">
                                {item.service_name}
                              </p>
                            </div>
                            <Badge
                              className={cn("capitalize", bookingStatusStyles[item.status])}
                              variant="outline"
                            >
                              {item.status}
                            </Badge>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3.5" /> {item.appointment_date}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock3 className="size-3.5" /> {item.appointment_time} IST ·{" "}
                              {item.consultation_mode}
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-foreground">
                              <IndianRupee className="size-3.5 text-[#7d5812]" />
                              {item.consultation_fee ?? 0}
                              {item.fee_label ? ` (${item.fee_label})` : ""} ·{" "}
                              <span className="text-[#7d5812]">Pay at clinic</span>
                            </span>
                          </div>
                          {item.medical_history && (
                            <p className="mt-2 rounded-lg bg-background/80 p-2 text-[11px] text-muted-foreground">
                              <strong className="text-foreground">Medical History:</strong>{" "}
                              {item.medical_history}
                            </p>
                          )}
                          {item.medical_history_files?.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {item.medical_history_files.map((file) => (
                                <button
                                  className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-muted"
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
                          {(item.admin_report_text ||
                            item.admin_report_files?.length > 0) && (
                            <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5 text-[11px] text-emerald-950">
                              <p className="font-semibold text-emerald-900">
                                Doctor&apos;s Consultation Report
                              </p>
                              {item.admin_report_text && (
                                <p className="mt-1 whitespace-pre-line">
                                  {item.admin_report_text}
                                </p>
                              )}
                              {item.admin_report_files?.length > 0 && (
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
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
                          {(item.status === "pending" || item.status === "confirmed") && (
                            <div className="mt-3 flex justify-end">
                              <Button
                                className="h-7 rounded-full text-[11px] text-destructive hover:text-destructive"
                                disabled={cancellingId === item.id}
                                onClick={() => handleCancelBooking(item.id)}
                                size="sm"
                                type="button"
                                variant="outline"
                              >
                                {cancellingId === item.id ? "Cancelling..." : "Cancel Request"}
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}

                      <PaginationControls
                        className="pt-3"
                        currentPage={bookingPage}
                        lastPage={bookingLastPage}
                        onPageChange={(nextPage) => {
                          void loadBookings(nextPage)
                        }}
                        perPage={6}
                        total={bookingTotal}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <form className="mt-5 space-y-4" onSubmit={handleProfileSave}>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Your Patient Details
                  </p>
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
          ) : (
            <div className="flex h-full flex-col justify-center gap-4">
              <div className="space-y-1 pb-2">
                <h2 className="font-serif text-2xl font-medium leading-snug text-primary sm:text-3xl">
                  {step === "email" ? "Sign in with Email OTP" : "Enter Verification Code"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {step === "email"
                    ? "Enter your email address to receive a 6-digit one-time passcode."
                    : `We sent a 6-digit OTP to ${email}.`}
                </p>
              </div>

              <div>
                  {error && (
                    <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
                      {error}
                    </div>
                  )}
                  {statusMessage && (
                    <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
                      {statusMessage}
                    </div>
                  )}

                  {step === "email" ? (
                    <form className="space-y-4" onSubmit={handleSendOtp}>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-primary" htmlFor="portal-email">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                          <Input
                            className="pl-9"
                            id="portal-email"
                            name="email"
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            type="email"
                            value={email}
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-primary" htmlFor="portal-name">
                            Full Name <span className="font-normal text-muted-foreground">(Optional)</span>
                          </label>
                          <Input
                            id="portal-name"
                            name="name"
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Aarav Sharma"
                            value={name}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-primary" htmlFor="portal-phone">
                            Mobile <span className="font-normal text-muted-foreground">(Optional)</span>
                          </label>
                          <Input
                            id="portal-phone"
                            name="phone"
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            value={phone}
                          />
                        </div>
                      </div>

                      <Button
                        className="w-full rounded-full"
                        disabled={submitting}
                        size="lg"
                        type="submit"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" /> Sending OTP...
                          </>
                        ) : (
                          <>
                            Send OTP <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>
                    </form>
                  ) : (
                    <form className="space-y-4" onSubmit={handleVerifyOtp}>
                      {devOtp && (
                        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                          Local Dev Mode OTP: <strong className="font-mono text-sm">{devOtp}</strong>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-primary" htmlFor="portal-otp">
                          6-Digit OTP
                        </label>
                        <div className="relative">
                          <KeyRound className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                          <Input
                            autoFocus
                            className="pl-9 font-mono tracking-[0.25em]"
                            id="portal-otp"
                            inputMode="numeric"
                            maxLength={6}
                            name="otp"
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                            placeholder="123456"
                            required
                            value={otp}
                          />
                        </div>
                      </div>

                      <Button
                        className="w-full rounded-full"
                        disabled={submitting || otp.length !== 6}
                        size="lg"
                        type="submit"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" /> Verifying...
                          </>
                        ) : (
                          <>
                            Verify & Sign In <ArrowRight className="size-4" />
                          </>
                        )}
                      </Button>

                      <div className="flex items-center justify-between text-xs">
                        <button
                          className="font-medium text-muted-foreground hover:text-primary"
                          onClick={() => {
                            setStep("email")
                            setOtp("")
                            setDevOtp(null)
                            setError(null)
                            setStatusMessage(null)
                          }}
                          type="button"
                        >
                          ← Change email
                        </button>
                        <button
                          className="font-medium text-primary disabled:text-muted-foreground"
                          disabled={resendCooldown > 0 || submitting}
                          onClick={handleResendOtp}
                          type="button"
                        >
                          {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <span>
                      Want to book without signing in?{" "}
                      <Link className="font-semibold text-primary hover:underline" href="/booking">
                        Book as Guest
                      </Link>
                    </span>
                    <Link className="font-medium text-muted-foreground hover:text-primary" href="/admin/login">
                      Admin Login →
                    </Link>
                  </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
