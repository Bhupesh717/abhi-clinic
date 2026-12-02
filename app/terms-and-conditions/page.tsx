import type { Metadata } from "next";
import {
  LegalDocumentLayout,
  type LegalSection,
} from "@/components/legal-document-layout";
import { getPageSeoMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("terms-and-conditions", {
    title: "Terms & Conditions",
    description:
      "Terms and Conditions for consultations, booking requests, and educational content at Ridhi Sidhi Homeo Clinic, Jaipur.",
  });
}

const sections: LegalSection[] = [
  {
    id: "complementary-care",
    title: "1. Complementary Care & Medical Disclaimer",
    paragraphs: [
      "Homeopathic consultations and lifestyle guidance offered by Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A., Rajasthan Homoeopathic Chikitsa Board Reg. No. 5782) at Ridhi Sidhi Homeo Clinic are complementary healthcare services.",
      "Our services do not replace emergency medical intervention. If you experience chest pain, sudden breathlessness, severe injury, high fever, or any life-threatening symptom, contact local emergency services or visit the nearest hospital immediately.",
    ],
  },
  {
    id: "educational-content",
    title: "2. Educational Blog & Website Content",
    paragraphs: [
      "All articles, wellness guides, and homeopathic remedy information published on this website (including our Health Journal) are provided solely for general educational awareness. They must not be used for self-diagnosis or self-medication without an individualized evaluation by a qualified physician.",
    ],
  },
  {
    id: "consultation-hours",
    title: "3. Clinic & Online Consultation Hours",
    paragraphs: [
      "Appointments follow India Standard Time (IST) and are subject to confirmation by our clinic team:",
    ],
    bullets: [
      "Monday – Saturday (In-Clinic): 10:00 AM to 1:00 PM at Mahesh Nagar, Jaipur",
      "Monday – Saturday (Online Video): 10:00 AM to 10:00 PM IST",
      "Urgent Patient Support WhatsApp: 24×7 on 09352015670",
      "Sunday: Urgent calls only (regular appointments unavailable)",
    ],
  },
  {
    id: "fees-rescheduling",
    title: "4. Consultation Fees & Rescheduling",
    paragraphs: [
      "Consultation fees listed on our Services and Booking pages correspond to first consultations and follow-up visits per specialty. If you need to reschedule or cancel a confirmed slot, please inform the clinic in advance via WhatsApp (09352015670) or email (dr.kaushikhpath@gmail.com).",
    ],
  },
  {
    id: "medication-continuity",
    title: "5. Continuity of Prescribed Medications",
    paragraphs: [
      "Patients managing Heart & Lifestyle Disorders, Hypertension, Diabetes Mellitus, Liver or Kidney conditions should never abruptly stop or alter existing allopathic or specialist prescriptions without consulting their treating physician.",
    ],
  },
  {
    id: "patient-responsibilities",
    title: "6. Accurate Health Information",
    paragraphs: [
      "To help Dr. Abhishek Kaushik and our multidisciplinary team (Case-Taking Analysts, Pharmacists, and Clinical Research support) provide safe guidance, patients agree to share accurate medical history, current medications, and recent diagnostic reports during consultations.",
    ],
  },
  {
    id: "clinic-jurisdiction",
    title: "7. Clinic Location & Governing Terms",
    paragraphs: [
      "These terms apply to services provided by Ridhi Sidhi Homeo Clinic · Dr. Abhishek Family Clinic, C 272, 60 Feet Road, Neelkanth Mahadev Mandir (First Gate from West), Mahesh Nagar, Gopal Pura Mode, Jaipur, Rajasthan 302015, and are governed by applicable Indian laws.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalDocumentLayout
      crossLink={{
        href: "/privacy-policy",
        label: "Read Privacy Policy",
      }}
      eyebrow="CLINIC GUIDELINES & TERMS"
      lastUpdated="Last updated: November 2026 · Ridhi Sidhi Homeo Clinic, Mahesh Nagar, Jaipur."
      sections={sections}
      subtitle="Guidelines governing in-clinic and online consultations, booking requests, and educational content at Ridhi Sidhi Homeo Clinic, Jaipur."
      title="Terms & Conditions"
    />
  );
}
