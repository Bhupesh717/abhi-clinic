"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { Loader2 } from "lucide-react"
import { AdminAuthProvider } from "@/components/admin/admin-auth-context"
import { fetchCurrentAdmin, type AuthUser } from "@/lib/auth"

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const isLoginRoute = pathname === "/admin/login"
  const [admin, setAdmin] = useState<AuthUser | null>(null)
  const [authorized, setAuthorized] = useState(isLoginRoute)

  useEffect(() => {
    if (isLoginRoute) {
      setAuthorized(true)
      setAdmin(null)
      return
    }

    // Keep already-verified admin session when navigating between admin sub-pages
    if (admin) {
      setAuthorized(true)
      return
    }

    let active = true
    setAuthorized(false)

    fetchCurrentAdmin().then((user) => {
      if (!active) return
      if (!user) {
        router.replace("/admin/login")
        return
      }
      setAdmin(user)
      setAuthorized(true)
    })

    return () => {
      active = false
    }
  }, [isLoginRoute, router, admin])

  if (!isLoginRoute && !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f3eb]">
        <Loader2 className="size-7 animate-spin text-primary" />
      </div>
    )
  }

  return <AdminAuthProvider value={admin}>{children}</AdminAuthProvider>
}
