import type { Metadata } from "next"
import { ContactPage } from "@/components/clinic-pages"

export const metadata: Metadata = { title: "Contact | Ridhi Sidhi Homeo Clinic", description: "Find Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur, or request an appointment." }

export default function Page() { return <main id="main-content"><ContactPage /></main> }
