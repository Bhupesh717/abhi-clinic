import type { Metadata } from "next"
import { BlogPage } from "@/components/clinic-pages"

export const metadata: Metadata = { title: "Health Journal | Ridhi Sidhi Homeo Clinic", description: "Clinic notes and educational health updates from Ridhi Sidhi Homeo Clinic." }

export default function Page() { return <main id="main-content"><BlogPage /></main> }
