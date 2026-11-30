import type { Metadata } from "next"
import { AboutPage } from "@/components/clinic-pages"

export const metadata: Metadata = { title: "About the Clinic | Ridhi Sidhi Homeo Clinic", description: "Meet Dr. Abhishek Kaushik and learn about Ridhi Sidhi Homeo Clinic in Jaipur." }

export default function Page() { return <main id="main-content"><AboutPage /></main> }
