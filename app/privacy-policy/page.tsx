import type { Metadata } from "next"
import {
  LegalDocumentLayout,
  type LegalSection,
} from "@/components/legal-document-layout"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("privacy-policy", {
    title: "Privacy Policy",
    description:
      "Privacy Policy for Ridhi Sidhi Homeo Clinic and Dr. Abhishek Family Clinic, Mahesh Nagar, Jaipur.",
  })
}

const sections: LegalSection[] = [
  {
    id: "information-collected",
    title: "1. Information We Collect",
    paragraphs: [
      "When you request an in-clinic or online appointment, submit a message through our contact form, or register on the patient portal, we may collect basic personal and contact information you voluntarily provide.",
    ],
    bullets: [
      "Full name, phone number, and email address for appointment confirmation",
      "Preferred consultation service, visit format (in-clinic or online), date, and time slot",
      "Optional brief health notes or diagnostic summaries shared prior to your consultation",
    ],
  },
  {
    id: "how-we-use-info",
    title: "2. How We Use Your Information",
    paragraphs: [
      "Your information is used strictly to provide patient care and coordinate clinic communication with Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.) and our multidisciplinary clinical team.",
    ],
    bullets: [
      "Scheduling, confirming, or rescheduling in-clinic and online appointments",
      "Providing follow-up care reminders and answering patient questions",
      "Maintaining organized clinical case histories for ongoing homeopathic care",
    ],
  },
  {
    id: "patient-confidentiality",
    title: "3. Patient Confidentiality & Records",
    paragraphs: [
      "Every consultation—whether at Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur or via telemedicine—is treated with strict medical confidentiality. We never sell, rent, or trade your personal details or health information to advertisers or third-party data brokers.",
    ],
  },
  {
    id: "online-telemedicine",
    title: "4. Online & WhatsApp Communication",
    paragraphs: [
      "For patient convenience, appointment updates and urgent patient support (24×7) may be coordinated via WhatsApp (09352015670), phone, or email (dr.kaushikhpath@gmail.com). Please avoid sending sensitive payment credentials or unrelated personal documents over messaging channels.",
    ],
  },
  {
    id: "data-retention",
    title: "5. Data Retention & Security",
    paragraphs: [
      "We retain clinical and appointment records only for as long as necessary to support your ongoing healthcare or comply with applicable healthcare record standards in India. Reasonable administrative and technical safeguards are used to protect your information against unauthorized access.",
    ],
  },
  {
    id: "your-rights",
    title: "6. Your Choices & Corrections",
    paragraphs: [
      "You may request updates, corrections, or removal of your contact details from clinic communications at any time. Please reach out using the clinic contact details below.",
    ],
  },
  {
    id: "privacy-contact",
    title: "7. Privacy Contact Details",
    paragraphs: [
      "Ridhi Sidhi Homeo Clinic · Dr. Abhishek Family Clinic, C 272, 60 Feet Road, Neelkanth Mahadev Mandir (First Gate from West), Mahesh Nagar, Gopal Pura Mode, Jaipur, Rajasthan 302015.",
      "Email: dr.kaushikhpath@gmail.com · WhatsApp: 09352015670.",
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      crossLink={{
        href: "/terms-and-conditions",
        label: "Read Terms & Conditions",
      }}
      eyebrow="LEGAL & PATIENT PRIVACY"
      lastUpdated="Last updated: November 2026 · Ridhi Sidhi Homeo Clinic, Mahesh Nagar, Jaipur."
      sections={sections}
      subtitle="How Ridhi Sidhi Homeo Clinic and Dr. Abhishek Family Clinic collect, protect, and respectfully handle your consultation details."
      title="Privacy Policy"
    />
  )
}
