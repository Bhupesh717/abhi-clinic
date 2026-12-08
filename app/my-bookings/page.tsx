import type { Metadata } from "next"
import { PatientPortalDashboard } from "@/components/patient-portal-dashboard"

export const metadata: Metadata = {
  title: "My Bookings & Medical History",
  description:
    "View all your consultations, fees, submitted medical history, and doctor reports at Dr. Abhishek Family Clinic.",
}

export default function MyBookingsPage() {
  return (
    <main id="main-content">
      <PatientPortalDashboard defaultTab="bookings" />
    </main>
  )
}
