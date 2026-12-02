"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { ArrowRight, Loader2, Lock, Mail, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ApiError } from "@/lib/api"
import { adminLogin, fetchCurrentAdmin } from "@/lib/auth"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [checking, setChecking] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCurrentAdmin()
      .then((admin) => {
        if (admin) {
          router.replace("/admin")
        }
      })
      .finally(() => setChecking(false))
  }, [router])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await adminLogin({ email: email.trim(), password })
      router.replace("/admin")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid admin credentials.")
    } finally {
      setSubmitting(false)
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f3eb]">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f3eb] px-4 py-12">
      <Card className="w-full max-w-md rounded-3xl border-border/80 bg-card shadow-[0_24px_70px_-38px_rgba(16,67,51,0.3)]">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex items-center justify-center gap-3">
            <div className="relative size-12 overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-primary/20">
              <Image
                alt="Dr. Abhishek Family Clinic Logo"
                className="object-contain"
                fill
                sizes="48px"
                src="/logo.png"
              />
            </div>
          </div>
          <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            <ShieldCheck className="size-4" /> Admin Panel
          </div>
          <CardTitle className="font-serif text-3xl text-primary">
            Administrator Sign In
          </CardTitle>
          <CardDescription>
            Sign in with your administrator email and password to manage bookings,
            users, blogs, SEO, and website settings.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-primary" htmlFor="admin-email">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  id="admin-email"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-primary" htmlFor="admin-password">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  id="admin-password"
                  name="password"
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                  type="password"
                  value={password}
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
                  <Loader2 className="size-4 animate-spin" /> Signing In...
                </>
              ) : (
                <>
                  Sign In to Dashboard <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 border-t border-border pt-4 text-center text-xs text-muted-foreground">
            <Link className="hover:text-primary" href="/">
              ← Back to Clinic Website
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
