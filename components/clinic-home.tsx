"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  HeartPulse,
  Leaf,
  MapPin,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { blogPosts } from "@/lib/blog-data";
import { clinicServices } from "@/lib/services-data";
import { cn } from "@/lib/utils";

const slides = [
  {
    eyebrow: "FAMILY PHYSICIAN & HOMEOPATHY",
    title: "A gentler, deeper path to lasting health.",
    copy: "Personalized homeopathic and lifestyle care led by Dr. Abhishek Kaushik in Mahesh Nagar, Jaipur — where every consultation begins by listening.",
    cta: "Book a Consultation",
    href: "/booking",
    secondaryCta: "Heart & Lifestyle Care",
    secondaryHref: "/heart-lifestyle-care",
  },
  {
    eyebrow: "HEART & LIFESTYLE CARE",
    title: "Preventive care built around your daily rhythm.",
    copy: "Thoughtful support for blood pressure balance, metabolic health, stress resilience, and sustainable everyday habits alongside your medical care.",
    cta: "Explore Heart Care",
    href: "/heart-lifestyle-care",
    secondaryCta: "View All Services",
    secondaryHref: "/services",
  },
  {
    eyebrow: "IN-CLINIC & ONLINE VISITS",
    title: "Unhurried one-to-one care, wherever you are.",
    copy: "Visit our calm Mahesh Nagar clinic in Jaipur or connect via a scheduled video consultation from the comfort of your home.",
    cta: "Meet Dr. Abhishek",
    href: "/about",
    secondaryCta: "Contact Clinic",
    secondaryHref: "/contact",
  },
];

const trustPillars = [
  {
    value: "Since 2009",
    label: "Serving Jaipur families with steady clinical experience",
  },
  {
    value: "BHMS, CCCH, M.H.A.",
    label: "Qualified homeopathic & hospital administration training",
  },
  {
    value: "In-Clinic & Online",
    label: "Flexible consultations in Mahesh Nagar & via video",
  },
  {
    value: "One-to-One",
    label: "Individualized case-taking tailored to your history",
  },
];

const careSteps = [
  {
    step: "01",
    title: "Choose your visit mode",
    copy: "Pick an in-clinic appointment in Mahesh Nagar, Jaipur or an online video consultation at a time that suits your week.",
  },
  {
    step: "02",
    title: "Detailed case conversation",
    copy: "Dr. Abhishek reviews your health history, daily routine, sleep, stress, and current medications without rushing.",
  },
  {
    step: "03",
    title: "Tailored care & follow-up",
    copy: "Receive an individualized homeopathic plan and realistic lifestyle guidance with structured follow-up checkpoints.",
  },
];

const faqs = [
  {
    q: "Can I book an online consultation if I live outside Jaipur?",
    a: "Yes. Both new consultations and follow-ups are available online in India Standard Time, alongside in-person visits at our Mahesh Nagar clinic.",
  },
  {
    q: "What should I bring or keep ready for my first visit?",
    a: "Please keep any recent lab reports, blood pressure readings, or a list of current medications handy so Dr. Abhishek can understand the complete picture.",
  },
  {
    q: "How does Heart & Lifestyle Care work alongside existing prescriptions?",
    a: "Our lifestyle and constitutional homeopathic support is designed to complement—never abruptly replace—your ongoing medical supervision or emergency care.",
  },
];

const testimonials = [
  {
    name: "Rajesh & Sunita Verma",
    location: "Mahesh Nagar, Jaipur",
    service: "Family & Child Care",
    quote:
      "Dr. Abhishek listens without rushing. From our grandson’s recurring seasonal allergies to our own checkups, his calm guidance and gentle remedies have made our whole family feel cared for.",
  },
  {
    name: "Meenakshi Sharma",
    location: "Mansarovar, Jaipur",
    service: "Heart & Lifestyle Care",
    quote:
      "I appreciated how clearly he reviewed my blood pressure logs and daily routine alongside my existing prescriptions. The structured sleep and lifestyle guidance made a steady, reassuring difference.",
  },
  {
    name: "Ankit Agarwal",
    location: "Gurugram (Online Visit)",
    service: "Online Consultation",
    quote:
      "Booking an online slot was effortless. Even over video, the consultation felt thorough and personal—every follow-up question was answered with clarity and patience.",
  },
  {
    name: "Kavita & Deepak Joshi",
    location: "Vaishali Nagar, Jaipur",
    service: "Liver & Digestive Care",
    quote:
      "We consulted Dr. Kaushik for fatty liver and persistent acidity. Within weeks of following his homeopathic plan and simple meal timing advice, digestion and energy felt noticeably lighter.",
  },
  {
    name: "Priya Rathore",
    location: "Tonk Road, Jaipur",
    service: "Women's Health Care",
    quote:
      "What sets the clinic apart is the privacy and empathy. Every concern was heard without judgment, and the follow-up plan was realistic and gentle.",
  },
  {
    name: "Suresh Chandak",
    location: "Bapu Nagar, Jaipur",
    service: "Skin & Hair Care",
    quote:
      "After trying multiple creams for recurring skin irritation, constitutional care at Ridhi Sidhi Homeo Clinic gave steady relief from within without harsh side effects.",
  },
];

export function ClinicHome() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [pauseTestimonials, setPauseTestimonials] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const reducedMotion = useReducedMotion();

  const featuredServices = clinicServices.slice(0, 3);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || pauseTestimonials) return;
    const timer = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [reducedMotion, pauseTestimonials]);

  const slide = slides[activeSlide];
  const slideMotion = reducedMotion
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -12 },
      };

  return (
    <>
      {/* Hero Section */}
      <section
        aria-label="Clinic highlights"
        className="container mx-auto px-4 pb-10 pt-5 sm:px-6 lg:px-8 lg:pt-8"
      >
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#12372a] text-white shadow-[0_24px_80px_-32px_rgba(16,67,51,0.45)]">
          <Image
            alt="Sunlit consultation room at Dr. Abhishek Family Clinic in Jaipur"
            className="absolute inset-0 -z-20 object-cover object-center"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1360px"
            src="/clinic-interior.png"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0e2e23]/95 via-[#143d2f]/80 to-[#143d2f]/30" />

          <div className="grid items-end gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.25fr_0.75fr] lg:px-14 lg:py-20">
            <div className="max-w-2xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSlide}
                  {...slideMotion}
                  transition={{
                    duration: reducedMotion ? 0.15 : 0.4,
                    ease: "easeOut",
                  }}
                >
                  <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f0d890]">
                    <span className="h-px w-7 bg-[#d8b155]" />
                    {slide.eyebrow}
                  </p>
                  <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[4rem]">
                    {slide.title}
                  </h1>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 sm:text-base">
                    {slide.copy}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "h-11 rounded-full bg-[#f7f4ea] px-6 text-sm font-semibold text-primary hover:bg-white",
                      )}
                      href={slide.href}
                    >
                      {slide.cta}
                      <ArrowUpRight className="size-4" />
                    </Link>
                    <Link
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "h-11 rounded-full border-white/30 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/20 hover:text-white",
                      )}
                      href={slide.secondaryHref}
                    >
                      {slide.secondaryCta}
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div
                aria-label="Featured highlights"
                className="mt-10 flex items-center gap-2.5"
                role="group"
              >
                {slides.map((item, index) => (
                  <button
                    aria-label={`Slide ${index + 1}: ${item.eyebrow}`}
                    aria-pressed={activeSlide === index}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      activeSlide === index
                        ? "w-10 bg-[#f0d890]"
                        : "w-5 bg-white/40 hover:bg-white/75",
                    )}
                    key={item.eyebrow}
                    onClick={() => setActiveSlide(index)}
                    type="button"
                  />
                ))}
              </div>
            </div>

            {/* Right Info Glass Card */}
            <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md lg:block">
              <div className="flex items-center gap-3 border-b border-white/15 pb-4">
                <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-transparent p-1">
                  <Image
                    alt="Ridhi Sidhi Homeo Clinic Emblem"
                    className="object-contain"
                    fill
                    sizes="44px"
                    src="/favicon.png"
                  />
                </div>
                <div>
                  <p className="font-serif text-lg font-semibold leading-tight text-white">
                    Ridhi Sidhi Homeo Clinic
                  </p>
                  <p className="text-xs text-white/75">
                    Dr. Abhishek Kaushik · Family Physician
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-3 text-xs text-white/90">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-white/75">
                    <MapPin className="size-3.5 text-[#f0d890]" /> Location
                  </span>
                  <span className="text-right font-medium">
                    Mahesh Nagar, Jaipur 302015
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-white/75">
                    <Clock3 className="size-3.5 text-[#f0d890]" /> Clinic
                  </span>
                  <span className="text-right font-medium">
                    Mon–Sat · 10:00 AM – 1:00 PM
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-white/75">
                    <Video className="size-3.5 text-[#f0d890]" /> Online
                  </span>
                  <span className="text-right font-medium">
                    Mon–Sat · 10:00 AM – 10:00 PM
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-2 text-white/75">
                    <ShieldCheck className="size-3.5 text-[#f0d890]" /> Urgent WhatsApp
                  </span>
                  <a
                    className="text-right font-medium text-[#f0d890] hover:underline"
                    href="https://wa.me/919352015670"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    24×7 · 09352015670
                  </a>
                </div>
              </div>
              <Link
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#d8b155] px-4 py-2.5 text-xs font-semibold text-[#112d22] transition-opacity hover:opacity-95"
                href="/booking"
              >
                <CalendarDays className="size-3.5" /> Check Available Slots
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Pillars Bar */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto grid grid-cols-1 divide-y divide-border px-4 sm:grid-cols-2 sm:divide-x sm:px-6 lg:grid-cols-4 lg:divide-y-0 lg:px-8">
          {trustPillars.map((item) => (
            <div
              className="px-4 py-6 text-center sm:text-left"
              key={item.value}
            >
              <p className="font-serif text-2xl font-semibold text-primary">
                {item.value}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Liver Health & Care Banners */}
      <section className="container mx-auto px-4 pt-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <Image
              alt="Homeopathy for Liver Health — Detox and Wellness"
              className="h-auto w-full object-contain"
              height={900}
              sizes="(max-width: 768px) 100vw, 50vw"
              src="/Liver_Health_Detox.png"
              width={1600}
            />
          </div>
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <Image
              alt="Dr. Kaushik's Iecoris Remedium — Liver Care Homeopathic Medicine"
              className="h-auto w-full object-contain"
              height={900}
              sizes="(max-width: 768px) 100vw, 50vw"
              src="/Liver_Care.png"
              width={1600}
            />
          </div>
        </div>
      </section>

      {/* Heart & Lifestyle Care Featured Section */}
      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-sm">
            <div className="relative aspect-[4/3] w-full">
              <Image
                alt="Holistic heart and lifestyle care with herbal tea, stethoscope, and blood pressure journal"
                className="object-cover"
                fill
                sizes="(max-width: 1024px) 100vw, 620px"
                src="/images/heart-lifestyle-care.jpg"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-card px-6 py-4">
              <div className="flex items-center gap-2.5 text-xs font-medium text-primary">
                <Activity className="size-4 text-[#b98a28]" />
                Blood pressure, metabolic balance & stress rhythm support
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                Signature Program
              </span>
            </div>
          </div>

          <div>
            <p className="eyebrow">HEART & LIFESTYLE CARE</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-primary sm:text-4xl lg:text-[2.65rem]">
              Steady cardiovascular & lifestyle wellness, guided step by step.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Modern heart and metabolic concerns rarely exist in isolation —
              sleep quality, work stress, daily movement, and constitutional
              health all play a part. We help you build calmer, sustainable
              routines alongside individualized homeopathic support.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Structured review of blood pressure logs, sleep & daily habits",
                "Complementary constitutional care aligned with your current medications",
                "Practical nutrition, stress recovery & pacing plans for busy households",
              ].map((point) => (
                <li
                  className="flex items-start gap-2.5 text-sm text-foreground/85"
                  key={point}
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-6",
                )}
                href="/heart-lifestyle-care"
              >
                Explore Heart & Lifestyle Care <ArrowRight className="size-4" />
              </Link>
              <Link
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full border-primary/25 px-6 text-primary",
                )}
                href="/booking?service=Heart%20%26%20Lifestyle%20Care"
              >
                Book Assessment
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Specialized Clinical Services Grid */}
      <section className="border-y border-border/70 bg-[#f3f0e7]/70 py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">FEATURED CONSULTATIONS</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-primary sm:text-4xl">
                Focused care for heart, metabolic & everyday health.
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                Explore our key consultation areas below, or view all 11
                specialized services on our Services page.
              </p>
            </div>
            <Link
              className={cn(
                buttonVariants({ variant: "outline" }),
                "w-fit rounded-full border-primary/25 bg-background px-5 text-primary hover:bg-primary/5",
              )}
              href="/services"
            >
              View All 11 Services <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {featuredServices.map((service, index) => (
              <motion.div
                key={service.slug}
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.3,
                  delay: reducedMotion ? 0 : Math.min(index * 0.04, 0.24),
                }}
              >
                <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border-border/80 bg-card shadow-none transition-all hover:-translate-y-1 hover:shadow-md">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f7f5ee]">
                    <Image
                      alt={service.alt}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                      src={service.image}
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-white/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary shadow-xs backdrop-blur-sm">
                      {service.category}
                    </span>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="font-serif text-2xl leading-snug text-primary">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {service.availableOnline ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-2.5 py-1 text-[11px] font-medium text-primary">
                            <Video className="size-3" /> Available online
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                            <MapPin className="size-3" /> In-clinic visit
                          </span>
                        )}
                        <span className="rounded-full bg-[#f5ebd2] px-2.5 py-1 text-[11px] font-semibold text-[#7d5812]">
                          {service.feeLabel}
                        </span>
                      </div>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {service.shortDescription}
                      </p>
                    </div>
                    <Link
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "mt-1 w-full rounded-full border-primary/25 text-primary hover:bg-primary hover:text-primary-foreground",
                      )}
                      href={`/booking?service=${encodeURIComponent(service.title)}`}
                    >
                      {service.ctaLabel} <ArrowUpRight className="size-4" />
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Dr. Abhishek Kaushik */}
      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 rounded-[2rem] border border-border/80 bg-card p-6 sm:p-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14 lg:p-12">
          <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-[1.5rem] border border-border/70 bg-[#ede9de]">
            <div className="relative aspect-[3/4] w-full">
              <Image
                alt="Dr. Abhishek Kaushik, Family Physician & Homeopathic Consultant"
                className="object-cover object-top"
                fill
                sizes="(max-width: 1024px) 100vw, 380px"
                src="/images/doctor-portrait.jpg"
              />
            </div>
            <div className="border-t border-border/70 bg-[#faf8f2] px-5 py-3.5 text-center">
              <p className="font-serif text-lg font-semibold text-primary">
                Dr. Abhishek Kaushik
              </p>
              <p className="text-xs font-medium text-[#9c721f]">
                BHMS · CCCH · M.H.A. · Jaipur
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow">MEET YOUR PHYSICIAN</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-primary sm:text-4xl">
              “Good care begins when a patient feels genuinely heard.”
            </h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
              With clinical experience in Jaipur since 2009, Dr. Abhishek
              Kaushik combines classical homeopathic practice with community
              health training and hospital administration insight. Every
              appointment makes room for your questions, long-term comfort, and
              clarity about next steps.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/80 bg-background p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Stethoscope className="size-4 text-[#b98a28]" /> Clinical
                  Focus
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Chronic lifestyle support, family medicine, pediatric & senior
                  wellness.
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-background p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <ShieldCheck className="size-4 text-[#b98a28]" /> Patient
                  Portal
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Track upcoming visits, follow-up notes & consultation
                  schedules online.
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-6",
                )}
                href="/about"
              >
                About Dr. Abhishek & Clinic <ArrowRight className="size-4" />
              </Link>
              <Link
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full border-primary/25 px-6 text-primary",
                )}
                href="/login"
              >
                Patient Log In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Process */}
      <section className="bg-primary py-16 text-primary-foreground lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f0d890]">
              <span className="h-px w-6 bg-[#d8b155]" />
              HOW IT WORKS
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
              Three calm steps from booking to ongoing care.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {careSteps.map((item) => (
              <div
                className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm"
                key={item.step}
              >
                <span className="font-serif text-3xl font-semibold text-[#f0d890]">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-semibold">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-white/80">
                  {item.copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Patient Testimonials Slider */}
      <section
        aria-label="Patient stories slider"
        className="border-b border-border/70 bg-[#f3f0e7]/70 py-16 lg:py-24"
        onMouseEnter={() => setPauseTestimonials(true)}
        onMouseLeave={() => setPauseTestimonials(false)}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="eyebrow">PATIENT STORIES</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-primary sm:text-4xl">
                Trusted by families across Jaipur & online.
              </h2>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                aria-label="Previous patient story"
                className="grid size-10 place-items-center rounded-full border border-primary/20 bg-card text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                onClick={() =>
                  setTestimonialIndex(
                    (prev) =>
                      (prev - 1 + testimonials.length) % testimonials.length,
                  )
                }
                type="button"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                aria-label="Next patient story"
                className="grid size-10 place-items-center rounded-full border border-primary/20 bg-card text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                onClick={() =>
                  setTestimonialIndex(
                    (prev) => (prev + 1) % testimonials.length,
                  )
                }
                type="button"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={testimonialIndex}
                initial={reducedMotion ? false : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{
                  duration: reducedMotion ? 0.15 : 0.35,
                  ease: "easeOut",
                }}
                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              >
                {[0, 1, 2].map((offset) => {
                  const item =
                    testimonials[
                      (testimonialIndex + offset) % testimonials.length
                    ];
                  return (
                    <div
                      key={`${item.name}-${offset}`}
                      className={cn(
                        offset === 1 && "hidden md:block",
                        offset === 2 && "hidden lg:block",
                      )}
                    >
                      <Card className="flex h-full flex-col justify-between rounded-2xl border-border/80 bg-card shadow-none">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-primary">
                              <Quote className="size-4" />
                            </span>
                            <div
                              aria-label="5 out of 5 stars"
                              className="flex items-center gap-0.5 text-[#c8962c]"
                            >
                              {Array.from({ length: 5 }).map((_, starIdx) => (
                                <Star
                                  className="size-3.5 fill-current"
                                  key={starIdx}
                                />
                              ))}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="flex flex-1 flex-col justify-between gap-6">
                          <p className="text-sm leading-7 text-foreground/85">
                            “{item.quote}”
                          </p>
                          <div className="border-t border-border/70 pt-4">
                            <p className="font-serif text-lg font-semibold text-primary">
                              {item.name}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                              <span>{item.location}</span>
                              <span className="rounded-full bg-primary/8 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                                {item.service}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            <div
              aria-label="Choose a patient story slide"
              className="mt-7 flex items-center justify-center gap-2"
              role="group"
            >
              {testimonials.map((item, idx) => (
                <button
                  aria-label={`Show story from ${item.name}`}
                  aria-pressed={testimonialIndex === idx}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    testimonialIndex === idx
                      ? "w-8 bg-primary"
                      : "w-2.5 bg-primary/25 hover:bg-primary/50",
                  )}
                  key={item.name}
                  onClick={() => setTestimonialIndex(idx)}
                  type="button"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blog Preview & FAQ */}
      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">HEALTH JOURNAL</p>
                <h2 className="mt-3 font-serif text-3xl font-semibold text-primary">
                  Recent notes from the clinic
                </h2>
              </div>
              <Link
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                href="/blog"
              >
                All articles <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="mt-7 space-y-4">
              {blogPosts.map((post) => (
                <Link
                  className="block rounded-2xl border border-border/80 bg-card p-5 transition-all hover:border-primary/35 hover:shadow-sm"
                  href={`/blog/${post.slug}`}
                  key={post.slug}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#9c721f]">
                    {post.category} · {post.readTime}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold text-primary">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {post.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow">COMMON QUESTIONS</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-primary">
              Before your visit
            </h2>
            <div className="mt-7 space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    className="rounded-2xl border border-border/80 bg-card"
                    key={faq.q}
                  >
                    <button
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      type="button"
                    >
                      <span className="font-medium text-primary">{faq.q}</span>
                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 text-primary transition-transform",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-border/60 px-5 py-4 text-sm leading-6 text-muted-foreground">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-primary/15 bg-[#eef2e8] p-6">
              <p className="font-serif text-2xl font-semibold text-primary">
                Ready to talk about your health?
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Choose a 30-minute in-clinic or online consultation slot in just
                a few clicks.
              </p>
              <Link
                className={cn(buttonVariants(), "mt-4 rounded-full px-5")}
                href="/booking"
              >
                Request an Appointment <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
