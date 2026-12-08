"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import {
  ArrowRight,
  CalendarDays,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ApiError } from "@/lib/api"
import { fetchCurrentUser, sendUserOtp, verifyUserOtp } from "@/lib/auth"

export function LoginPortal() {
  const router = useRouter()
  const [step, setStep] = useState<"email" | "otp">("email")
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [otp, setOtp] = useState("")
  const [devOtp, setDevOtp] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)

  const [initializing, setInitializing] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchCurrentUser()
      .then((currentUser) => {
        if (!active) return
        if (currentUser) {
          router.replace("/my-bookings")
          return
        }
        setInitializing(false)
      })
      .catch(() => {
        if (active) setInitializing(false)
      })
    return () => {
      active = false
    }
  }, [router])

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
      await verifyUserOtp({
        email: email.trim(),
        otp: otp.trim(),
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
      })
      router.replace("/my-bookings")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid or expired OTP.")
      setSubmitting(false)
    }
  }

  if (initializing) {
    return (
      <section className="container mx-auto flex min-h-[420px] items-center justify-center px-4 py-16">
        <Loader2 className="size-7 animate-spin text-primary" />
      </section>
    )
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

        {/* Right Login Form Panel */}
        <div className="p-7 sm:p-10">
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
                    Book Now
                  </Link>
                </span>
                <Link className="font-medium text-muted-foreground hover:text-primary" href="/admin/login">
                  Admin Login →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
