import type { Metadata } from "next"
import { LoginPortal } from "@/components/login-portal"

export const metadata: Metadata = {
  title: "Patient Log In",
  description:
    "Sign in to the Dr. Abhishek Family Clinic patient portal to manage your consultations.",
}

export default function LoginPage() {
  return (
    <main id="main-content">
      <LoginPortal />
    </main>
  )
}
