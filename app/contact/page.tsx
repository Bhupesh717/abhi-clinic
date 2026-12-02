import type { Metadata } from "next"
import { ContactPage } from "@/components/clinic-pages"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("contact", {
    title: "Contact | Ridhi Sidhi Homeo Clinic",
    description:
      "Find Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur, or request an appointment.",
  })
}

export default function Page() { return <main id="main-content"><ContactPage /></main> }
