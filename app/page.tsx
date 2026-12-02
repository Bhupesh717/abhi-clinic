import type { Metadata } from "next"
import { ClinicHome } from "@/components/clinic-home"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("home", {
    title: "Dr. Abhishek Family Clinic | Ridhi Sidhi Homeo Clinic · Jaipur",
    description:
      "Thoughtful, personalized homeopathic and family physician consultations with Dr. Abhishek Kaushik in Mahesh Nagar, Jaipur.",
  })
}

export default function HomePage() {
  return <main id="main-content"><ClinicHome /></main>
}
