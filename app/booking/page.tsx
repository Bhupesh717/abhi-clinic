import type { Metadata } from "next"
import { Suspense } from "react"
import { BookingFlow } from "@/components/booking-flow"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("booking", {
    title: "Book an Appointment | Ridhi Sidhi Homeo Clinic",
    description:
      "Choose a date and time to request a consultation with Dr. Abhishek Kaushik in Jaipur.",
  })
}

export default function Page() {
  return <main id="main-content"><Suspense fallback={<div className="mx-auto max-w-4xl px-5 py-16 text-center text-muted-foreground">Loading appointment calendar…</div>}><BookingFlow /></Suspense></main>
}
