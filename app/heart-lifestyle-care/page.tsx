import type { Metadata } from "next"
import { HeartLifestyleContent } from "@/components/heart-lifestyle-page"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("heart-lifestyle-care", {
    title: "Heart & Lifestyle Care",
    description:
      "Preventive cardiometabolic wellness, blood pressure balance, and holistic lifestyle care with Dr. Abhishek Kaushik in Jaipur.",
  })
}

export default function HeartLifestyleCarePage() {
  return (
    <main id="main-content">
      <HeartLifestyleContent />
    </main>
  )
}
