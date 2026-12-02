import Link from "next/link"
import { ArrowLeft, CalendarDays, Stethoscope } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFoundPage() {
  return (
    <main className="container mx-auto flex min-h-[65vh] flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
        <Stethoscope className="size-8" />
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#9c721f]">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-primary sm:text-5xl">
        We couldn’t find that page.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        The link you followed may be outdated or moved. Explore our services,
        read the Health Journal, or schedule a consultation directly.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link className={cn(buttonVariants({ size: "lg" }), "rounded-full px-6")} href="/">
          <ArrowLeft className="size-4" /> Back to Home
        </Link>
        <Link
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-6")}
          href="/booking"
        >
          <CalendarDays className="size-4" /> Book Consultation
        </Link>
      </div>
    </main>
  )
}
