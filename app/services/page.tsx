import type { Metadata } from "next"
import { ServicesPage } from "@/components/clinic-pages"

export const metadata: Metadata = { title: "Services | Ridhi Sidhi Homeo Clinic", description: "Explore personalized homeopathic consultations at Ridhi Sidhi Homeo Clinic, Jaipur." }

export default function Page() { return <main id="main-content"><ServicesPage /></main> }
