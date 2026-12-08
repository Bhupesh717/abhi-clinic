export type ServiceCategory =
  | "All"
  | "Heart & Metabolic"
  | "Organ & Systemic"
  | "Family & Personal"

export type ClinicService = {
  slug: string
  title: string
  category: Exclude<ServiceCategory, "All">
  image: string
  alt: string
  availableOnline: boolean
  feeAmount: number
  feeLabel: string
  ctaLabel: "Book Now"
  shortDescription: string
  highlights: string[]
}

export const serviceCategories: ServiceCategory[] = [
  "All",
  "Heart & Metabolic",
  "Organ & Systemic",
  "Family & Personal",
]

export const clinicServices: ClinicService[] = [
  {
    slug: "blockage-in-heart-vessels-cad",
    title: "Blockage in Heart Vessels (CAD)",
    category: "Heart & Metabolic",
    image: "/images/services/cad-heart.jpg",
    alt: "Cardiovascular wellness and coronary artery support illustration",
    availableOnline: true,
    feeAmount: 500,
    feeLabel: "₹500",
    ctaLabel: "Book Now",
    shortDescription:
      "Complementary constitutional care and lifestyle rhythm support for coronary artery wellness alongside ongoing cardiac supervision.",
    highlights: [
      "Detailed review of cardiac reports & daily tolerance",
      "Lifestyle pacing, stress & lipid-supportive guidance",
      "Available via online video & Mahesh Nagar clinic",
    ],
  },
  {
    slug: "diabetes-mellitus",
    title: "Diabetes Mellitus",
    category: "Heart & Metabolic",
    image: "/images/services/diabetes.jpg",
    alt: "Diabetes and metabolic wellness setup with glucose monitor and fresh herbs",
    availableOnline: true,
    feeAmount: 200,
    feeLabel: "₹200 first, then ₹350",
    ctaLabel: "Book Now",
    shortDescription:
      "Individualized metabolic support focusing on steady energy, glucose-friendly daily routines, and long-term constitutional balance.",
    highlights: [
      "Review of fasting, PP & HbA1c trends",
      "Practical meal timing & movement habits",
      "First visit ₹200 · Follow-ups ₹350",
    ],
  },
  {
    slug: "hypertension",
    title: "Hypertension",
    category: "Heart & Metabolic",
    image: "/images/services/hypertension.jpg",
    alt: "Blood pressure monitoring cuff, herbal tea, and wellness journal",
    availableOnline: true,
    feeAmount: 200,
    feeLabel: "₹200 first, then ₹350",
    ctaLabel: "Book Now",
    shortDescription:
      "Holistic blood pressure management support combining constitutional remedies with calmer sleep, stress recovery, and sodium mindfulness.",
    highlights: [
      "Morning & evening blood pressure log review",
      "Stress resilience & restorative sleep habits",
      "First visit ₹200 · Follow-ups ₹350",
    ],
  },
  {
    slug: "female-problems",
    title: "Female Problems",
    category: "Family & Personal",
    image: "/images/services/female-problems.jpg",
    alt: "Women's hormonal wellness and botanical homeopathic care",
    availableOnline: true,
    feeAmount: 200,
    feeLabel: "₹200 first, then ₹350",
    ctaLabel: "Book Now",
    shortDescription:
      "Respectful, confidential consultations for menstrual balance, PCOS patterns, hormonal transitions, and everyday vitality.",
    highlights: [
      "Private, unhurried case-taking",
      "Gentle hormonal & cycle rhythm support",
      "First visit ₹200 · Follow-ups ₹350",
    ],
  },
  {
    slug: "kidney-ailments",
    title: "Kidney Ailments",
    category: "Organ & Systemic",
    image: "/images/services/kidney-ailments.jpg",
    alt: "Renal wellness illustration with water and botanical leaves",
    availableOnline: true,
    feeAmount: 200,
    feeLabel: "₹200 first, then ₹350",
    ctaLabel: "Book Now",
    shortDescription:
      "Supportive homeopathic evaluation for urinary discomfort, recurrent stone tendencies, and renal wellness guidance.",
    highlights: [
      "Hydration & dietary stone-prevention habits",
      "Review of ultrasound & renal lab reports",
      "First visit ₹200 · Follow-ups ₹350",
    ],
  },
  {
    slug: "liver-disease",
    title: "Liver Disease",
    category: "Organ & Systemic",
    image: "/images/services/liver-disease.jpg",
    alt: "Liver health and natural homeopathic detox care illustration",
    availableOnline: true,
    feeAmount: 200,
    feeLabel: "First Consultation ₹200 · Then ₹500",
    ctaLabel: "Book Now",
    shortDescription:
      "Targeted care for fatty liver patterns, bilirubin balance, and digestive-hepatic vitality with structured follow-up.",
    highlights: [
      "LFT & ultrasound review with Dr. Abhishek",
      "Hepatic-friendly nutrition & detox pacing",
      "First visit ₹200 · Follow-ups ₹500",
    ],
  },
  {
    slug: "bone-fracture-ligament-injuries",
    title: "Bone Fracture / Ligament Injuries",
    category: "Organ & Systemic",
    image: "/images/services/bone-ligament.jpg",
    alt: "Orthopedic joint and ligament recovery illustration",
    availableOnline: true,
    feeAmount: 300,
    feeLabel: "₹300",
    ctaLabel: "Book Now",
    shortDescription:
      "Complementary homeopathic recovery support for post-fracture healing, sprains, ligament strain, and joint stiffness.",
    highlights: [
      "Supports comfortable tissue & bone recovery",
      "Complements orthopedic splinting & physiotherapy",
      "Online & in-clinic consultations · ₹300",
    ],
  },
  {
    slug: "child-growth",
    title: "Child Growth",
    category: "Family & Personal",
    image: "/images/services/child-growth.svg",
    alt: "Child growth milestones and gentle pediatric wellness illustration",
    availableOnline: true,
    feeAmount: 300,
    feeLabel: "₹300",
    ctaLabel: "Book Now",
    shortDescription:
      "Gentle pediatric consultations supporting healthy physical growth, appetite, immunity, and restful sleep in growing children.",
    highlights: [
      "Child-friendly, easy-to-take remedies",
      "Nutrition, sleep & seasonal immunity guidance",
      "Online & in-clinic consultations · ₹300",
    ],
  },
  {
    slug: "digestive-system-related-problem",
    title: "Digestive System Related Problem",
    category: "Organ & Systemic",
    image: "/images/services/digestive-care.jpg",
    alt: "Soothing herbal tea and digestive wellness botanicals",
    availableOnline: true,
    feeAmount: 300,
    feeLabel: "₹300",
    ctaLabel: "Book Now",
    shortDescription:
      "Individualized care for acidity, bloating, irregular bowel habits, IBS sensitivities, and sluggish digestion.",
    highlights: [
      "Identifies food & stress triggers calmly",
      "Sustainable everyday gut-friendly habits",
      "Online & in-clinic consultations · ₹300",
    ],
  },
  {
    slug: "mens-issues",
    title: "Men's Issues",
    category: "Family & Personal",
    image: "/images/services/mens-issues.svg",
    alt: "Dignified men's health and vitality consultation illustration",
    availableOnline: true,
    feeAmount: 300,
    feeLabel: "₹300",
    ctaLabel: "Book Now",
    shortDescription:
      "Discreet, non-judgmental consultations addressing men’s vitality, stress fatigue, hormonal balance, and personal wellness.",
    highlights: [
      "100% private one-to-one consultation",
      "Addresses physical energy & stress load",
      "Online & in-clinic consultations · ₹300",
    ],
  },
  {
    slug: "skin-and-hair-disease",
    title: "Skin and Hair Disease",
    category: "Family & Personal",
    image: "/images/services/skin-hair.svg",
    alt: "Botanical skin and hair wellness serum bottle with aloe and rosemary",
    availableOnline: false,
    feeAmount: 200,
    feeLabel: "₹200",
    ctaLabel: "Book Now",
    shortDescription:
      "Root-cause homeopathic support for recurring eczema, acne, allergies, scalp concerns, and hair thinning.",
    highlights: [
      "Gentle internal remedies without harsh steroids",
      "Focus on triggers, immunity & scalp health",
      "In-clinic consultation · ₹200",
    ],
  },
]

const extraServicePricing: Record<
  string,
  { feeAmount: number; feeLabel: string }
> = {
  "Heart & Lifestyle Care": {
    feeAmount: 200,
    feeLabel: "₹200 first, then ₹350",
  },
}

export function getServiceFeeInfo(serviceName: string): {
  feeAmount: number
  feeLabel: string
} {
  const matched = clinicServices.find((item) => item.title === serviceName)
  if (matched) {
    return {
      feeAmount: matched.feeAmount,
      feeLabel: matched.feeLabel,
    }
  }

  return (
    extraServicePricing[serviceName] ?? {
      feeAmount: 200,
      feeLabel: "₹200",
    }
  )
}
