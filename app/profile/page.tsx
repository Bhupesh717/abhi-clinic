import type { Metadata } from "next"
import { PatientPortalDashboard } from "@/components/patient-portal-dashboard"

export const metadata: Metadata = {
  title: "Patient Profile",
  description:
    "Manage your patient profile and consultation history at Dr. Abhishek Family Clinic.",
}

export default function ProfilePage() {
  return (
    <main id="main-content">
      <PatientPortalDashboard defaultTab="profile" />
    </main>
  )
}
