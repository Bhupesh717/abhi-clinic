"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowUpRight, ListChecks, Mail, MessageCircle, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export type LegalSection = {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

export function LegalDocumentLayout({
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  sections,
  crossLink,
}: {
  eyebrow: string
  title: string
  subtitle: string
  lastUpdated: string
  sections: LegalSection[]
  crossLink: { href: string; label: string }
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "")

  useEffect(() => {
    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: "-110px 0px -60% 0px", threshold: 0.1 }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [sections])

  return (
    <main id="main-content">
      <section className="border-b border-border/70 bg-gradient-to-b from-[#edf2e8] to-background">
        <div className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
            href="/"
          >
            <ArrowLeft className="size-3.5" /> Back to Home
          </Link>
          <p className="eyebrow mt-5 block">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[300px_1fr] lg:items-start lg:gap-12">
          {/* Sticky Left Table of Contents */}
          <aside
            aria-label="Table of contents"
            className="lg:sticky lg:top-24 lg:self-start"
          >
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
              <div className="flex items-center gap-2 border-b border-border/70 pb-3">
                <ListChecks className="size-4 text-[#b98a28]" />
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  Table of Contents
                </h2>
              </div>
              <nav className="mt-3 flex flex-col gap-1">
                {sections.map((section) => {
                  const isActive = activeId === section.id
                  return (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={() => setActiveId(section.id)}
                      className={cn(
                        "rounded-xl border-l-2 px-3 py-2 text-xs leading-5 transition-colors",
                        isActive
                          ? "border-[#b98a28] bg-primary/8 font-semibold text-primary"
                          : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-primary"
                      )}
                    >
                      {section.title}
                    </a>
                  )
                })}
              </nav>

              <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4 text-xs">
                <p className="font-semibold text-primary">Need Assistance?</p>
                <a
                  className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-primary"
                  href="https://wa.me/919352015670"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <MessageCircle className="size-3.5 text-primary" />
                  WhatsApp: 09352015670
                </a>
                <a
                  className="flex items-center gap-2 break-all text-muted-foreground transition-colors hover:text-primary"
                  href="mailto:dr.kaushikhpath@gmail.com"
                >
                  <Mail className="size-3.5 shrink-0 text-primary" />
                  dr.kaushikhpath@gmail.com
                </a>
                <Link
                  className="mt-2 inline-flex items-center gap-1 pt-1 font-semibold text-primary hover:underline"
                  href={crossLink.href}
                >
                  {crossLink.label} <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Legal Content */}
          <div className="space-y-6">
            {sections.map((section) => (
              <article
                className="scroll-mt-24 rounded-2xl border border-border/80 bg-card p-6 sm:p-8"
                id={section.id}
                key={section.id}
              >
                <h2 className="font-serif text-2xl font-semibold text-primary sm:text-[1.65rem]">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((para, idx) => (
                    <p
                      className="text-sm leading-7 text-muted-foreground sm:text-base"
                      key={idx}
                    >
                      {para}
                    </p>
                  ))}
                </div>
                {section.bullets && (
                  <ul className="mt-4 space-y-2 rounded-xl border border-border/70 bg-[#faf8f2] p-4 sm:p-5">
                    {section.bullets.map((bullet, idx) => (
                      <li
                        className="flex items-start gap-2.5 text-sm leading-6 text-foreground/85"
                        key={idx}
                      >
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#b98a28]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-primary/15 bg-[#eef2e8] p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{lastUpdated}</span>
              </div>
              <Link
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                href="/contact"
              >
                Contact Clinic <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
