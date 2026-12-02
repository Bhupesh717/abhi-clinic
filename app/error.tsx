"use client"

import Link from "next/link"
import { useEffect } from "react"
import { RefreshCw } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Application error boundary:", error)
  }, [error])

  return (
    <main className="container mx-auto flex min-h-[65vh] flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9c721f]">
        Something Went Wrong
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-primary sm:text-4xl">
        Unable to load this view right now.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        Please try refreshing the page. If the issue persists, return to the
        clinic homepage.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button className="rounded-full px-6" onClick={() => reset()} type="button">
          <RefreshCw className="size-4" /> Try Again
        </Button>
        <Link
          className={cn(buttonVariants({ variant: "outline" }), "rounded-full px-6")}
          href="/"
        >
          Go to Home
        </Link>
      </div>
    </main>
  )
}
