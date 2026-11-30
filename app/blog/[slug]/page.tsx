import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ShieldCheck,
  UserCheck,
} from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { blogPosts, getBlogPostBySlug } from "@/lib/blog-data"
import { cn } from "@/lib/utils"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPostBySlug(slug)
  if (!post) {
    return { title: "Article Not Found" }
  }
  return {
    title: post.title,
    description: post.description,
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params
  const post = getBlogPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const relatedPosts = blogPosts.filter((p) => p.slug !== post.slug)

  return (
    <main id="main-content">
      <section className="border-b border-border/70 bg-gradient-to-b from-[#edf2e8] to-background">
        <div className="container mx-auto px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
            href="/blog"
          >
            <ArrowLeft className="size-3.5" /> Back to Health Journal
          </Link>

          <div className="mt-6 max-w-4xl">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#9c721f]">
                <BookOpen className="size-3.5" /> {post.readTime}
              </span>
              <span className="text-muted-foreground">· {post.publishedLabel}</span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-primary sm:text-5xl">
              {post.title}
            </h1>

            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              {post.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-foreground/80">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <UserCheck className="size-4 text-primary" />
                {post.author}
              </span>
              <span className="text-muted-foreground">· Ridhi Sidhi Homeo Clinic, Jaipur</span>
            </div>
          </div>
        </div>
      </section>

      <article className="container mx-auto px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-12">
          <div>
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1.5rem] border border-border/80 bg-[#f7f5ee]">
              <Image
                alt={post.alt}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 820px"
                src={post.image}
              />
            </div>

            <div className="mt-8 space-y-8">
              {post.sections.map((section, idx) => (
                <section className="space-y-3" key={idx}>
                  {section.heading && (
                    <h2 className="font-serif text-2xl font-semibold text-primary sm:text-3xl">
                      {section.heading}
                    </h2>
                  )}
                  {section.paragraphs?.map((para, pIdx) => (
                    <p
                      className="text-sm leading-7 text-foreground/85 sm:text-base sm:leading-8"
                      key={pIdx}
                    >
                      {para}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="space-y-3 rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
                      {section.bullets.map((item, bIdx) => (
                        <li
                          className="text-sm leading-6 text-foreground/85 sm:text-base"
                          key={bIdx}
                        >
                          {item.label && (
                            <span className="font-semibold text-primary">
                              {item.label}:{" "}
                            </span>
                          )}
                          <span className="text-muted-foreground">
                            {item.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {post.disclaimer && (
              <div className="mt-10 flex items-start gap-3 rounded-2xl border border-border bg-[#eef2e8] p-5 text-xs leading-6 text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{post.disclaimer}</span>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <Card className="rounded-2xl border-primary/15 bg-[#f3f0e7] shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-2xl text-primary">
                  Consult Dr. Abhishek Kaushik
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p className="leading-6">
                  Have questions about your symptoms, reports, or individualized
                  homeopathic care? Schedule an in-clinic or online visit.
                </p>
                <div className="rounded-xl border border-border/80 bg-card p-3.5 text-xs leading-5">
                  <p className="font-semibold text-primary">
                    Timings (Mon – Sat IST)
                  </p>
                  <p className="mt-1">Clinic: 10:00 AM – 1:00 PM</p>
                  <p>Online: 10:00 AM – 10:00 PM</p>
                  <p>WhatsApp (24×7): 09352015670</p>
                </div>
                <Link
                  className={cn(buttonVariants(), "w-full rounded-full")}
                  href="/booking"
                >
                  <CalendarDays className="size-4" /> Book Consultation
                </Link>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border/80 bg-card shadow-none">
              <CardHeader>
                <CardTitle className="font-serif text-xl text-primary">
                  More from the Journal
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {relatedPosts.map((rel) => (
                  <Link
                    className="block rounded-xl border border-border/70 p-3.5 transition-colors hover:border-primary/35 hover:bg-muted/30"
                    href={`/blog/${rel.slug}`}
                    key={rel.slug}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9c721f]">
                      {rel.category} · {rel.readTime}
                    </p>
                    <p className="mt-1 font-serif text-base font-semibold leading-snug text-primary">
                      {rel.title}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Read article <ArrowRight className="size-3.5" />
                    </span>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </aside>
        </div>
      </article>

      <section className="border-t border-border/70 bg-primary py-12 text-primary-foreground">
        <div className="container mx-auto flex flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
              Ready for personalized guidance?
            </h2>
            <p className="mt-1 text-sm text-white/80">
              Book a 30-minute consultation in Mahesh Nagar, Jaipur or online.
            </p>
          </div>
          <Link
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "w-fit rounded-full bg-[#f7f4ea] px-6 text-primary hover:bg-white"
            )}
            href="/booking"
          >
            Request Appointment <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  )
}
