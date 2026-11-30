"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, type FormEvent } from "react"
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function LoginPortal() {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [signedInUser, setSignedInUser] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const identifier = String(data.get("email") || data.get("name") || "Patient")
    setSignedInUser(identifier)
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
              Sign in to view upcoming appointments, track follow-up reminders,
              and stay connected with Dr. Abhishek Kaushik’s clinic team in
              Jaipur.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-white/85">
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 text-[#f0d890]" />
              Review confirmed in-clinic & online slots
            </p>
            <p className="flex items-center gap-2">
              <UserCheck className="size-4 text-[#f0d890]" />
              Access family consultation summaries
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-[#f0d890]" />
              Private, patient-first care records
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10">
          {signedInUser ? (
            <div className="flex h-full flex-col justify-center text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="size-7" />
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold text-primary">
                Welcome back!
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Signed in preview as <span className="font-semibold text-foreground">{signedInUser}</span>.
              </p>
              <p className="mt-4 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-5 text-muted-foreground">
                This is a frontend preview of the Patient Portal. Live login
                sessions and medical records connect when backend authentication
                is enabled.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  className={cn(buttonVariants(), "rounded-full px-6")}
                  href="/booking"
                >
                  Book Consultation <ArrowRight className="size-4" />
                </Link>
                <Button
                  className="rounded-full"
                  onClick={() => setSignedInUser(null)}
                  variant="outline"
                >
                  Sign Out
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="inline-flex rounded-full border border-border bg-muted/50 p-1">
                <button
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                    mode === "login"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-primary"
                  )}
                  onClick={() => setMode("login")}
                  type="button"
                >
                  Log In
                </button>
                <button
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                    mode === "register"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-primary"
                  )}
                  onClick={() => setMode("register")}
                  type="button"
                >
                  New Patient
                </button>
              </div>

              <Card className="mt-6 border-0 bg-transparent p-0 shadow-none">
                <CardHeader className="px-0 pb-4 pt-0">
                  <CardTitle className="font-serif text-2xl text-primary sm:text-3xl">
                    {mode === "login"
                      ? "Sign in to your account"
                      : "Create a patient profile"}
                  </CardTitle>
                  <CardDescription>
                    {mode === "login"
                      ? "Enter your registered email or mobile number to continue."
                      : "Register your details for quicker consultation scheduling."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="px-0 pb-0">
                  <form className="space-y-4" onSubmit={handleSubmit}>
                    {mode === "register" && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-primary" htmlFor="portal-name">
                          Full Name
                        </label>
                        <Input
                          id="portal-name"
                          name="name"
                          placeholder="e.g. Aarav Sharma"
                          required
                        />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-primary" htmlFor="portal-email">
                        Email or Mobile Number
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                        <Input
                          className="pl-9"
                          id="portal-email"
                          name="email"
                          placeholder="you@example.com or +91 98765 43210"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-primary" htmlFor="portal-password">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                        <Input
                          className="pl-9"
                          id="portal-password"
                          name="password"
                          placeholder="••••••••"
                          required
                          type="password"
                        />
                      </div>
                    </div>
                    <Button className="h-11 w-full rounded-full text-sm font-semibold" type="submit">
                      {mode === "login" ? "Log In to Portal" : "Create Patient Account"}
                      <ArrowRight className="size-4" />
                    </Button>
                  </form>

                  <div className="mt-6 border-t border-border pt-5 text-center text-xs text-muted-foreground">
                    Prefer to book directly without signing in?{" "}
                    <Link
                      className="font-semibold text-primary hover:underline"
                      href="/booking"
                    >
                      Request an appointment
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
