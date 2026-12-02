"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, type ReactNode } from "react"
import {
  BarChart3,
  CalendarCheck2,
  ExternalLink,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react"
import { useAdminAuth } from "@/components/admin/admin-auth-context"
import { Button } from "@/components/ui/button"
import { adminLogout } from "@/lib/auth"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck2 },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/blogs", label: "Blogs & Blog SEO", icon: FileText },
  { href: "/admin/seo", label: "Page-Wise SEO", icon: Globe },
  { href: "/admin/settings", label: "Website Settings", icon: Settings },
]

export function AdminShell({
  title,
  description,
  actions,
  children,
}: {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const admin = useAdminAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await adminLogout()
    router.replace("/admin/login")
  }

  if (!admin) return null

  return (
    <div className="flex min-h-screen bg-[#f6f3eb] text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border bg-primary text-primary-foreground lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/15 px-5 py-5">
            <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-white p-0.5">
              <Image
                alt="Clinic Logo"
                className="object-contain"
                fill
                sizes="40px"
                src="/logo.png"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-semibold">
                Clinic Admin
              </p>
              <p className="truncate text-[11px] text-[#f0d890]">
                {admin.email}
              </p>
            </div>
          </div>

          <nav className="space-y-1 p-3">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href)
              return (
                <Link
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-white text-primary shadow-xs"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                  )}
                  href={item.href}
                  key={item.href}
                >
                  <Icon className="size-4 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/15 p-4">
          <Link
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
            href="/"
            target="_blank"
          >
            <span>Open Live Website</span>
            <ExternalLink className="size-3.5" />
          </Link>
          <Button
            className="w-full justify-start rounded-xl border-white/20 bg-transparent text-xs text-white hover:bg-white/10 hover:text-white"
            onClick={handleLogout}
            size="sm"
            variant="outline"
          >
            <LogOut className="size-3.5" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                className="rounded-lg lg:hidden"
                onClick={() => setMobileOpen((o) => !o)}
                size="icon"
                variant="outline"
              >
                {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </Button>
              <div>
                <h1 className="font-serif text-xl font-semibold text-primary sm:text-2xl">
                  {title}
                </h1>
                {description && (
                  <p className="text-xs text-muted-foreground">{description}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>

          {mobileOpen && (
            <nav className="mt-3 space-y-1 border-t border-border pt-3 lg:hidden">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href)
                return (
                  <Link
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-foreground/80 hover:bg-muted"
                    )}
                    href={item.href}
                    key={item.href}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Link>
                )
              })}
              <div className="flex items-center justify-between gap-2 pt-2">
                <Link className="text-xs font-medium text-primary" href="/" target="_blank">
                  Open Website
                </Link>
                <Button onClick={handleLogout} size="sm" variant="outline">
                  <LogOut className="size-3.5" /> Sign Out
                </Button>
              </div>
            </nav>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
