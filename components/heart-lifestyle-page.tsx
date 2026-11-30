import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const pillars = [
  {
    icon: HeartPulse,
    title: "Hypertension (High BP)",
    description:
      "Structured review of home blood pressure logs, morning and evening trends, stress triggers, and individualized homeopathic support alongside your ongoing medical care.",
    bookingHref: "/booking?service=Hypertension",
  },
  {
    icon: Activity,
    title: "Cholesterol & Lipid Care",
    description:
      "Practical guidance around lipid profile trends, metabolic pacing, daily movement, and home-cooked nutrition to support healthier long-term cardiovascular balance.",
    bookingHref: "/booking?service=Heart%20%26%20Lifestyle%20Care",
  },
  {
    icon: Wind,
    title: "Breathlessness & Stamina",
    description:
      "Careful evaluation of exertional fatigue, breathlessness, sleep quality, and daily energy resilience to help you feel steadier through everyday activities.",
    bookingHref: "/booking?service=Blockage%20in%20Heart%20Vessels%20(CAD)",
  },
  {
    icon: ShieldCheck,
    title: "Preventive & Post-Care Wellness",
    description:
      "Complementary constitutional care and sustainable habit building for long-term heart health and steady post-care recovery under standard medical supervision.",
    bookingHref: "/booking?service=Heart%20%26%20Lifestyle%20Care",
  },
];

const visitIncludes = [
  "30-minute unhurried consultation with Dr. Abhishek Kaushik",
  "Review of recent blood pressure readings, lipid profile & HbA1c reports",
  "Coordinated care mindset — complements ongoing prescribed medications",
  "Personalized homeopathic prescription & actionable lifestyle checklist",
  "Scheduled follow-up milestones (in-clinic in Jaipur or online video)",
];

export function HeartLifestyleContent() {
  return (
    <>
      <section className="border-b border-border/70 bg-gradient-to-b from-[#eaf1e6] to-background">
        <div className="container mx-auto grid items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="eyebrow">HEART & LIFESTYLE CARE</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-primary sm:text-5xl">
              Homeopathic Heart & Lifestyle Care in Jaipur
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
              At Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur, Dr. Abhishek
              Kaushik (BHMS, CCCH, M.H.A.) provides individualized homeopathic
              support for cardiovascular wellness and lifestyle disorders
              alongside standard medical guidance.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-6",
                )}
                href="/booking?service=Heart%20%26%20Lifestyle%20Care"
              >
                Book Heart & Lifestyle Visit <ArrowUpRight className="size-4" />
              </Link>
              <Link
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full border-primary/25 px-6 text-primary",
                )}
                href="/contact"
              >
                Ask the Clinic
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-sm">
            <div className="relative aspect-[4/3] w-full">
              <Image
                alt="Blood pressure journal, herbal tea, and stethoscope for heart and lifestyle wellness"
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 540px"
                src="/images/heart-lifestyle-care.jpg"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">FOUR PILLARS OF SUPPORT</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-primary sm:text-4xl">
            Looking beyond numbers on a report.
          </h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            Lab values matter, and so does how you sleep, work, eat, and recover
            each day. We look at all four together.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {pillars.map(({ icon: Icon, title, description, bookingHref }) => (
            <Card
              className="flex flex-col justify-between rounded-2xl border-border/80 bg-card shadow-none transition-all hover:border-primary/30 hover:shadow-sm"
              key={title}
            >
              <CardHeader>
                <span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <CardTitle className="pt-2 font-serif text-2xl text-primary">
                  {title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <p className="text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
                <Link
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                  href={bookingHref}
                >
                  Book consultation <ArrowRight className="size-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-[#f3f0e7]/80 py-14 lg:py-20">
        <div className="container mx-auto grid items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-[1.75rem] border border-border/80 bg-card p-6 sm:p-9">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" /> What Your Consultation Includes
            </div>
            <h2 className="mt-4 font-serif text-3xl font-semibold text-primary">
              Personalized attention from day one.
            </h2>
            <ul className="mt-6 space-y-3.5">
              {visitIncludes.map((item) => (
                <li
                  className="flex items-start gap-3 text-sm leading-6 text-foreground/85"
                  key={item}
                >
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Link
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-6",
                )}
                href="/booking?service=Heart%20%26%20Lifestyle%20Care"
              >
                Schedule Consultation <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-primary/15 bg-card p-6">
              <h3 className="font-serif text-2xl font-semibold text-primary">
                Safe, complementary approach
              </h3>
              <p className="mt-2.5 text-sm leading-7 text-muted-foreground">
                Never stop or change prescribed blood pressure, cardiac, or
                diabetes medications on your own. Our consultations are designed
                to support your overall wellbeing alongside regular physician
                monitoring.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-[#eef2e8] p-5 text-xs leading-6 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>
                If you are experiencing chest pain, shortness of breath, sudden
                dizziness, or any emergency symptoms, seek immediate hospital or
                emergency medical care.
              </span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
