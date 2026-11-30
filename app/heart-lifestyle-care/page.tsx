import type { Metadata } from "next"
import { HeartLifestyleContent } from "@/components/heart-lifestyle-page"

export const metadata: Metadata = {
  title: "Heart & Lifestyle Care",
  description:
    "Preventive cardiometabolic wellness, blood pressure balance, and holistic lifestyle care with Dr. Abhishek Kaushik in Jaipur.",
}

export default function HeartLifestyleCarePage() {
  return (
    <main id="main-content">
      <HeartLifestyleContent />
    </main>
  )
}
