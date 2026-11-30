import Image from "next/image"
import type { ReactNode } from "react"

export function PageBanner({
  label,
  title,
  description,
  children,
}: {
  label: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/70 bg-[#12382b] text-white">
      <Image
        alt="Homeopathic remedies, amber dropper bottles, and fresh botanical herbs"
        className="absolute inset-0 -z-20 object-cover object-center"
        fill
        priority
        sizes="100vw"
        src="/ecae73_931426ce5e5246db9ea19a009dadc99emv2.png"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0d2b21]/92 via-[#133b2d]/80 to-[#133b2d]/45" />

      <div className="container mx-auto px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f0d890]">
          <span className="h-px w-6 bg-[#d8b155]" />
          {label}
        </p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
          {description}
        </p>
        {children}
      </div>
    </section>
  )
}
