import type { Metadata } from "next"
import { ServicesPage } from "@/components/clinic-pages"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("services", {
    title: "Services | Ridhi Sidhi Homeo Clinic",
    description:
      "Explore personalized homeopathic consultations at Ridhi Sidhi Homeo Clinic, Jaipur.",
  })
}

export default function Page() { return <main id="main-content"><ServicesPage /></main> }
