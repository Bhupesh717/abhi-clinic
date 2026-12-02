"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { sendAnalyticsBeacon, trackAnalyticsEvent } from "@/lib/analytics"

export function AnalyticsTracker() {
  const pathname = usePathname()
  const enteredAtRef = useRef<number>(Date.now())
  const maxScrollRef = useRef<number>(0)
  const sentLeaveRef = useRef<boolean>(false)

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) {
      return
    }

    enteredAtRef.current = Date.now()
    maxScrollRef.current = 0
    sentLeaveRef.current = false

    const pageTitle = typeof document !== "undefined" ? document.title : pathname
    const referrer = typeof document !== "undefined" ? document.referrer : ""

    void trackAnalyticsEvent({
      event_type: "page_view",
      page_path: pathname,
      page_title: pageTitle,
      referrer: referrer || undefined,
    })

    const updateScroll = () => {
      const doc = document.documentElement
      const scrollTop = window.scrollY || doc.scrollTop || 0
      const scrollHeight = doc.scrollHeight - window.innerHeight
      if (scrollHeight <= 0) {
        maxScrollRef.current = 100
        return
      }
      const pct = Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100)))
      if (pct > maxScrollRef.current) {
        maxScrollRef.current = pct
      }
    }

    const flushLeave = () => {
      if (sentLeaveRef.current) return
      sentLeaveRef.current = true
      const duration = Math.max(1, Math.round((Date.now() - enteredAtRef.current) / 1000))
      sendAnalyticsBeacon({
        event_type: "page_leave",
        page_path: pathname,
        page_title: typeof document !== "undefined" ? document.title : pathname,
        duration_seconds: duration,
        scroll_depth: maxScrollRef.current,
      })
    }

    window.addEventListener("scroll", updateScroll, { passive: true })
    window.addEventListener("pagehide", flushLeave)

    return () => {
      window.removeEventListener("scroll", updateScroll)
      window.removeEventListener("pagehide", flushLeave)
      flushLeave()
    }
  }, [pathname])

  return null
}
