import type { Metadata } from "next"
import { AboutPage } from "@/components/clinic-pages"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("about", {
    title: "About the Clinic | Ridhi Sidhi Homeo Clinic",
    description:
      "Meet Dr. Abhishek Kaushik and learn about Ridhi Sidhi Homeo Clinic in Jaipur.",
  })
}

export default function Page() { return <main id="main-content"><AboutPage /></main> }
