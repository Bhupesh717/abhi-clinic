"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  HeartPulse,
  Leaf,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { Textarea } from "@/components/ui/textarea";
import {
  clinicServices,
  serviceCategories,
  type ServiceCategory,
} from "@/lib/services-data";
import { blogCategories, blogPosts } from "@/lib/blog-data";
import { fetchPublicBlogs, type BlogRecord } from "@/lib/blogs";
import { PageBanner } from "@/components/page-banner";
import { ServiceMetaBadges } from "@/components/service-meta-badges";
import { cn } from "@/lib/utils";

export function AboutPage() {
  const credentials = [
    {
      title: "BHMS (2003 Batch)",
      detail:
        "Swasthya Kalyan Homoeopathic Medical College & Research Centre, Jaipur — affiliated with Dr. Sarvepalli Radhakrishnan Rajasthan Ayurved University, Jodhpur.",
    },
    {
      title: "CCCH",
      detail:
        "Certificate Course in Community Health, strengthening primary care and community wellness perspectives.",
    },
    {
      title: "M.H.A.",
      detail:
        "Master’s in Hospital Administration, supporting structured, patient-first clinical care.",
    },
  ];

  const teamHighlights = [
    "Case-Taking Analysts",
    "Qualified Pharmacists",
    "Clinical Research Unit",
    "M.Sc./Ph.D. & Psychologist",
    "Online & Telemedicine Care",
  ];

  return (
    <>
      <PageBanner
        label="ABOUT US"
        title="Care grounded in listening, clinical rigor, and trust."
        description="Meet Dr. Abhishek Kaushik and the multidisciplinary team behind Ridhi Sidhi Homeo Clinic in Mahesh Nagar, Jaipur."
      />

      <section className="container mx-auto px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-sm">
            <div className="relative aspect-[3/4] w-full">
              <Image
                alt="Dr. Abhishek Kaushik at Ridhi Sidhi Homeo Clinic, Jaipur"
                className="object-cover object-top"
                fill
                sizes="(max-width: 1024px) 100vw, 460px"
                src="/images/doctor-portrait.jpg"
              />
            </div>
            <div className="flex items-center justify-between border-t border-border/70 bg-[#faf8f2] px-6 py-4">
              <div>
                <p className="font-serif text-xl font-semibold text-primary">
                  Dr. Abhishek Kaushik
                </p>
                <p className="text-xs font-medium text-[#9c721f]">
                  Reg. No. 5782 · Practicing since 2009
                </p>
              </div>
              <div className="relative size-10 overflow-hidden rounded-full bg-white p-0.5 ring-1 ring-[#b98a28]/40">
                <Image
                  alt="Clinic emblem"
                  className="object-contain"
                  fill
                  sizes="40px"
                  src="/favicon.png"
                />
              </div>
            </div>
          </div>

          <div>
            <p className="eyebrow">MEET YOUR DOCTOR</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-primary sm:text-4xl">
              Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.)
            </h2>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3.5 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="size-3.5 text-[#b98a28]" />
              Rajasthan Homoeopathic Chikitsa Board Reg. No.: 5782
            </div>
            <p className="mt-5 text-sm leading-7 text-muted-foreground sm:text-base">
              Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.) is a dedicated
              Homeopathic Physician in Mahesh Nagar, Jaipur with clinical
              experience since 2009. He practices at Ridhi Sidhi Homeo Clinic
              (Mahesh Nagar, Jaipur), focusing on the holistic homeopathic
              management of Heart & Lifestyle Disorders, Diabetes, Sexual
              Health, and Female & Child Care.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              He completed his BHMS (2003 Batch) from Swasthya Kalyan
              Homoeopathic Medical College and Research Centre, Jaipur
              (affiliated with Dr. Sarvepalli Radhakrishnan Rajasthan Ayurved
              University, Jodhpur), along with a Certificate Course in Community
              Health (CCCH) and a Master’s in Hospital Administration (M.H.A.).
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {credentials.map((cred) => (
                <div
                  className="rounded-xl border border-border/80 bg-card p-4"
                  key={cred.title}
                >
                  <p className="inline-flex items-center gap-1.5 font-serif text-lg font-semibold text-primary">
                    <Award className="size-4 text-[#b98a28]" />
                    {cred.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {cred.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-border/80 bg-[#faf8f2] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9c721f]">
                Multidisciplinary Team · 13–30 Years Experience
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {teamHighlights.map((member) => (
                  <span
                    className="rounded-full border border-primary/15 bg-card px-3 py-1 text-xs font-medium text-primary"
                    key={member}
                  >
                    {member}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "rounded-full px-6",
                )}
                href="/booking"
              >
                Book a Consultation <ArrowUpRight className="size-4" />
              </Link>
              <Link
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "rounded-full border-primary/25 px-6 text-primary",
                )}
                href="/heart-lifestyle-care"
              >
                Heart & Lifestyle Care
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-[#f3f0e7]/80 py-14 lg:py-20">
        <div className="container mx-auto grid items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="eyebrow">OUR APPROACH & EDUCATION</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-primary sm:text-4xl">
              Natural, holistic care that empowers every patient.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              We offer a natural and holistic approach to traditional medicine
              that promotes healing and wellness through advanced practices and
              treatments. As healthcare practitioners, it is our responsibility
              to encourage and educate our patients to take care of their
              health.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Heart & Lifestyle Disorders, Diabetes & Metabolic Care",
                "Sexual Health, Women’s & Child Care",
                "In-person visits in Mahesh Nagar, Jaipur",
                "Online & Telemedicine consultations across India",
              ].map((item) => (
                <div
                  className="flex items-start gap-2.5 text-sm text-foreground/85"
                  key={item}
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-border/80 shadow-sm">
            <Image
              alt="Calm sunlit consultation space at Ridhi Sidhi Homeo Clinic"
              className="object-cover"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              src="/clinic-interior.png"
            />
          </div>
        </div>
      </section>
    </>
  );
}

export function ServicesPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>("All");

  const filtered =
    selectedCategory === "All"
      ? clinicServices
      : clinicServices.filter((s) => s.category === selectedCategory);

  return (
    <>
      <PageBanner
        label="OUR SERVICES"
        title="Specialized consultations shaped around your health needs."
        description="Explore all 11 consultation areas with transparent fees, online & in-clinic availability, and direct appointment scheduling."
      />

      <section className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {serviceCategories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                type="button"
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
                )}
              >
                {category}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {filtered.length} of {clinicServices.length} consultations
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <Card
              className="group flex flex-col overflow-hidden rounded-2xl border-border/80 bg-card shadow-none transition-all hover:-translate-y-0.5 hover:shadow-md"
              id={service.slug}
              key={service.slug}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f7f5ee]">
                <Image
                  alt={service.alt}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                  src={service.image}
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-white/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary backdrop-blur-sm">
                  {service.category}
                </span>
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-2xl leading-snug text-primary">
                  {service.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-5">
                <div className="space-y-3">
                  <ServiceMetaBadges
                    availableOnline={service.availableOnline}
                    feeLabel={service.feeLabel}
                  />
                  <p className="text-sm leading-6 text-muted-foreground">
                    {service.shortDescription}
                  </p>
                  <ul className="space-y-1.5 pt-1">
                    {service.highlights.map((h) => (
                      <li
                        className="flex items-start gap-2 text-xs leading-5 text-foreground/80"
                        key={h}
                      >
                        <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  className={cn(buttonVariants(), "w-full rounded-full")}
                  href={`/booking?service=${encodeURIComponent(service.title)}`}
                >
                  {service.ctaLabel} <ArrowUpRight className="size-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-primary py-14 text-primary-foreground">
        <div className="container mx-auto flex flex-col gap-5 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f0d890]">
              NEED GUIDANCE?
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold">
              Not sure which consultation fits best?
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Start with a 30-minute one-to-one conversation — online or in
              Mahesh Nagar, Jaipur.
            </p>
          </div>
          <Link
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "w-fit rounded-full bg-[#f7f4ea] px-6 text-primary hover:bg-white",
            )}
            href="/booking"
          >
            Choose a Time <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

type DisplayBlogCard = {
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  image: string;
  alt: string;
};

function mapBlogRecords(records: BlogRecord[]): DisplayBlogCard[] {
  return records.map((b) => ({
    slug: b.slug,
    title: b.title,
    description: b.excerpt || "",
    category: b.category || "Health Guide",
    readTime: b.read_time || "4 min read",
    image: b.featured_image || "/images/services/kidney-ailments.jpg",
    alt: b.title,
  }));
}

export function BlogPage({
  initialBlogs = null,
  initialCategories = [],
  initialLastPage = 1,
  initialTotal = 0,
}: {
  initialBlogs?: BlogRecord[] | null;
  initialCategories?: string[];
  initialLastPage?: number;
  initialTotal?: number;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(initialLastPage);
  const [total, setTotal] = useState<number>(initialTotal);
  const [apiBlogs, setApiBlogs] = useState<DisplayBlogCard[] | null>(
    initialBlogs ? mapBlogRecords(initialBlogs) : null,
  );
  const [categories, setCategories] = useState<string[]>(
    initialCategories.length > 0
      ? ["All", ...initialCategories]
      : [...blogCategories],
  );
  const [loading, setLoading] = useState<boolean>(initialBlogs === null);

  useEffect(() => {
    // Skip redundant initial fetch when SSR/ISR already provided page 1 unfiltered data
    if (
      initialBlogs !== null &&
      page === 1 &&
      selectedCategory === "All" &&
      searchQuery.trim() === ""
    ) {
      setApiBlogs(mapBlogRecords(initialBlogs));
      setLastPage(initialLastPage);
      setTotal(initialTotal);
      setLoading(false);
      return;
    }

    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      fetchPublicBlogs({
        category: selectedCategory,
        search: searchQuery.trim() || undefined,
        page,
        per_page: 9,
      })
        .then((res) => {
          if (!active) return;
          setApiBlogs(mapBlogRecords(res.blogs.data));
          setLastPage(res.blogs.last_page);
          setTotal(res.blogs.total);
          if (res.categories.length > 0) {
            setCategories(["All", ...res.categories]);
          }
        })
        .catch(() => {
          if (!active) return;
          setApiBlogs(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, searchQuery.trim() ? 220 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, selectedCategory, searchQuery, initialBlogs, initialLastPage, initialTotal]);

  const fallbackList: DisplayBlogCard[] = blogPosts
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description,
      category: p.category,
      readTime: p.readTime,
      image: p.image,
      alt: p.alt,
    }))
    .filter((a) => {
      const matchesCat =
        selectedCategory === "All" || a.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });

  const filtered = apiBlogs !== null ? apiBlogs : fallbackList;

  return (
    <>
      <PageBanner
        label="HEALTH JOURNAL & BLOG"
        title="Thoughtful reading for everyday wellbeing."
        description="Practical clinic notes, liver & kidney health guides, and heart & lifestyle wellness articles from Dr. Abhishek Kaushik."
      />

      <section className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                type="button"
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-primary",
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              aria-label="Search articles"
              className="h-9 rounded-full pl-9 text-xs"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search health articles..."
              value={searchQuery}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No published articles matched your filter.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <Card
                className="group flex flex-col overflow-hidden rounded-2xl border-border/80 bg-card shadow-none transition-all hover:shadow-md"
                key={article.slug}
              >
                <Link
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#f7f5ee]"
                  href={`/blog/${article.slug}`}
                >
                  <Image
                    alt={article.alt}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                    src={article.image}
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary backdrop-blur-sm">
                    {article.category}
                  </span>
                </Link>
                <CardHeader>
                  <div className="flex items-center gap-2 text-xs text-[#9c721f]">
                    <BookOpen className="size-3.5" />
                    <span>{article.readTime}</span>
                  </div>
                  <CardTitle className="pt-1 font-serif text-2xl leading-snug text-primary">
                    <Link
                      className="hover:underline"
                      href={`/blog/${article.slug}`}
                    >
                      {article.title}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-5">
                  <p className="text-sm leading-6 text-muted-foreground">
                    {article.description}
                  </p>
                  <div className="flex items-center justify-between border-t border-border/70 pt-4">
                    <Link
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                      href={`/blog/${article.slug}`}
                    >
                      Read article <ArrowRight className="size-4" />
                    </Link>
                    <Link
                      className="text-xs font-medium text-muted-foreground hover:text-primary"
                      href="/booking"
                    >
                      Book consult
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {apiBlogs !== null && (
          <PaginationControls
            className="mt-8"
            currentPage={page}
            lastPage={lastPage}
            onPageChange={setPage}
            perPage={9}
            total={total}
          />
        )}

        <p className="mt-8 flex items-start gap-2 rounded-xl border border-border/70 bg-card px-4 py-3 text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          Educational articles on this journal are for general wellness
          awareness and do not replace an individualized clinical evaluation.
        </p>
      </section>
    </>
  );
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <>
      <PageBanner
        label="CONTACT US"
        title="We’re here to help you take the next step."
        description="Reach out for clinic directions in Mahesh Nagar, Jaipur, online consultation questions, or appointment support."
      />

      <section className="container mx-auto px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-5">
            <Card className="rounded-2xl border-border/80 bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-2xl text-primary">
                  Visit Ridhi Sidhi Homeo Clinic
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-primary">
                      C 272, 60 Feet Road, Neelkanth Mahadev Mandir
                    </p>
                    <p className="mt-0.5 leading-6 text-muted-foreground">
                      (First Gate from West), Mahesh Nagar, Gopal Pura Mode,
                      Jaipur, Rajasthan 302015
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-0.5 size-5 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-primary">
                      Opening Hours (IST)
                    </p>
                    <p className="mt-0.5 leading-6 text-muted-foreground">
                      Monday – Saturday:
                      <br />
                      Clinic Timings: 10:00 AM to 1:00 PM
                      <br />
                      Online Timings: 10:00 AM to 10:00 PM
                      <br />
                      Urgent Patient Support WhatsApp: 24×7
                      <br />
                      Sunday: Urgent Calls Only
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-5 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-primary">
                      WhatsApp & Direct Support
                    </p>
                    <a
                      className="mt-0.5 inline-block text-muted-foreground transition-colors hover:text-primary hover:underline"
                      href="https://wa.me/919352015670"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      09352015670 (24×7 Urgent Patient Support)
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 size-5 shrink-0 text-primary" />
                  <div>
                    <p className="font-semibold text-primary">Email</p>
                    <a
                      className="mt-0.5 inline-block text-muted-foreground transition-colors hover:text-primary hover:underline"
                      href="mailto:dr.kaushikhpath@gmail.com"
                    >
                      dr.kaushikhpath@gmail.com
                    </a>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    className={cn(buttonVariants(), "rounded-full px-5")}
                    href="/booking"
                  >
                    Book an Appointment <ArrowUpRight className="size-4" />
                  </Link>
                  <a
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "rounded-full border-primary/25 px-5 text-primary",
                    )}
                    href="https://wa.me/919352015670"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    WhatsApp Clinic
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-primary/15 bg-[#eef2e8] shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-xl text-primary">
                  Important Note Before Visiting
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">
                For urgent symptoms or medical emergencies, please contact local
                emergency services or visit the nearest hospital. Online booking
                requests are confirmed by our clinic team.
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border-border/80 bg-card shadow-none">
            <CardHeader>
              <CardTitle className="font-serif text-2xl text-primary">
                Send a Message to the Clinic
              </CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="rounded-xl border border-primary/20 bg-[#eef2e8] p-6 text-center">
                  <CheckCircle2 className="mx-auto size-10 text-primary" />
                  <h3 className="mt-3 font-serif text-2xl font-semibold text-primary">
                    Message Received
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Thank you for reaching out. In a live deployment, our clinic
                    coordinator will respond to your message during clinic
                    hours.
                  </p>
                  <Button
                    className="mt-5 rounded-full"
                    onClick={() => setSubmitted(false)}
                    variant="outline"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-semibold text-primary"
                        htmlFor="contact-name"
                      >
                        Full Name
                      </label>
                      <Input
                        id="contact-name"
                        placeholder="Your name"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-semibold text-primary"
                        htmlFor="contact-phone"
                      >
                        Phone Number
                      </label>
                      <Input
                        id="contact-phone"
                        placeholder="+91 98765 43210"
                        required
                        type="tel"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-semibold text-primary"
                      htmlFor="contact-email"
                    >
                      Email Address
                    </label>
                    <Input
                      id="contact-email"
                      placeholder="you@example.com"
                      required
                      type="email"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      className="text-xs font-semibold text-primary"
                      htmlFor="contact-topic"
                    >
                      How can we help?
                    </label>
                    <Textarea
                      className="min-h-28"
                      id="contact-topic"
                      placeholder="Ask about consultation availability, online visits, or clinic directions..."
                      required
                    />
                  </div>
                  <Button
                    className="h-11 w-full rounded-full sm:w-auto sm:px-7"
                    type="submit"
                  >
                    <Send className="size-4" /> Send Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
