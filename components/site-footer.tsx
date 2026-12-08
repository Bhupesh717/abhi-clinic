"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowUpRight, Clock, HeartHandshake, Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react"
import { fetchPublicSettings, type WebsiteSettingsMap } from "@/lib/admin"

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/heart-lifestyle-care", label: "Heart & Lifestyle Care" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
  { href: "/my-bookings", label: "My Bookings" },
  { href: "/login", label: "Log In" },
]

export function SiteFooter() {
  const pathname = usePathname()
  const [settings, setSettings] = useState<WebsiteSettingsMap>({})

  useEffect(() => {
    let active = true
    fetchPublicSettings()
      .then((s) => {
        if (active) setSettings(s)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  if (pathname.startsWith("/admin")) {
    return null
  }

  return (
    <footer className="border-t border-border bg-[#f3f0e7] text-foreground">
      <div className="container mx-auto px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_1fr_1fr]">
          <div>
            <Link className="inline-flex items-center gap-3.5" href="/">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-white p-0.5 shadow-sm ring-1 ring-[#b98a28]/40">
                <Image
                  alt="Dr. Abhishek Family Physician Logo"
                  className="object-contain"
                  fill
                  sizes="56px"
                  src="/logo.png"
                />
              </div>
              <div>
                <span className="block font-serif text-xl font-semibold text-primary">
                  {settings.site_name || "Dr. Abhishek Family Clinic"}
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9c721f]">
                  {settings.site_tagline || "Ridhi Sidhi Homeo Clinic"}
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Personalized homeopathic and family physician consultations led by
              Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.) in Mahesh Nagar, Jaipur
              since 2009.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-3.5 py-1.5 text-xs font-medium text-primary">
              <HeartHandshake className="size-3.5 text-[#9c721f]" />
              Compassionate Care · In-Clinic & Online
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    className="text-muted-foreground transition-colors hover:text-primary"
                    href={item.href}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Clinic Details
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  {settings.contact_address ||
                    "C 272, 60 Feet Road, Neelkanth Mahadev Mandir (First Gate from West), Mahesh Nagar, Gopal Pura Mode, Jaipur, Rajasthan 302015"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Mon – Sat Clinic: {settings.clinic_timings || "10:00 AM – 1:00 PM"}
                  <br />
                  Mon – Sat Online: {settings.online_timings || "10:00 AM – 10:00 PM"}
                  <br />
                  Urgent WhatsApp: 24×7 · Sun: Urgent Calls Only
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="size-4 shrink-0 text-primary" />
                <a
                  className="transition-colors hover:text-primary"
                  href={`https://wa.me/${(settings.whatsapp_number || "919352015670").replace(/\D/g, "")}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  WhatsApp: {settings.contact_phone || "09352015670"}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-primary" />
                <a
                  className="break-all transition-colors hover:text-primary"
                  href={`mailto:${settings.contact_email || "dr.kaushikhpath@gmail.com"}`}
                >
                  {settings.contact_email || "dr.kaushikhpath@gmail.com"}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Book Consultation
            </h2>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Reserve an in-clinic or online video consultation at a time that
              fits your schedule.
            </p>
            <Link
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
              href="/booking"
            >
              Book Now <ArrowUpRight className="size-4" />
            </Link>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-4 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary/70" />
              Complementary care. For emergencies, please contact local emergency services.
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-border/80 bg-[#ebe7dc]">
        <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} Dr. Abhishek Family Clinic · Ridhi Sidhi Homeo Clinic, Jaipur
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              className="transition-colors hover:text-primary hover:underline"
              href="/privacy-policy"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-border">·</span>
            <Link
              className="transition-colors hover:text-primary hover:underline"
              href="/terms-and-conditions"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
