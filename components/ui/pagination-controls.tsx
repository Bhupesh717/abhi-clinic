"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function buildPageNumbers(currentPage: number, lastPage: number): (number | "ellipsis")[] {
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, i) => i + 1)
  }

  const pages: (number | "ellipsis")[] = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(lastPage - 1, currentPage + 1)

  if (start > 2) pages.push("ellipsis")
  for (let p = start; p <= end; p++) {
    pages.push(p)
  }
  if (end < lastPage - 1) pages.push("ellipsis")
  pages.push(lastPage)

  return pages
}

export function PaginationControls({
  currentPage,
  lastPage,
  total,
  perPage,
  onPageChange,
  className,
}: {
  currentPage: number
  lastPage: number
  total?: number
  perPage?: number
  onPageChange: (page: number) => void
  className?: string
}) {
  if (lastPage <= 1) return null

  const pages = buildPageNumbers(currentPage, lastPage)
  const from = total !== undefined && perPage ? (currentPage - 1) * perPage + 1 : null
  const to = total !== undefined && perPage ? Math.min(currentPage * perPage, total) : null

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs",
        className
      )}
    >
      <p className="text-muted-foreground">
        {from !== null && to !== null && total !== undefined
          ? `Showing ${from}–${to} of ${total}`
          : `Page ${currentPage} of ${lastPage}`}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          aria-label="Previous page"
          className="h-8 rounded-full px-2.5 text-xs"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          size="sm"
          type="button"
          variant="outline"
        >
          <ChevronLeft className="size-3.5" /> Prev
        </Button>

        {pages.map((item, idx) =>
          item === "ellipsis" ? (
            <span className="px-1 text-muted-foreground" key={`ellipsis-${idx}`}>
              …
            </span>
          ) : (
            <Button
              aria-current={item === currentPage ? "page" : undefined}
              className="size-8 rounded-full p-0 text-xs"
              key={item}
              onClick={() => onPageChange(item)}
              size="sm"
              type="button"
              variant={item === currentPage ? "default" : "outline"}
            >
              {item}
            </Button>
          )
        )}

        <Button
          aria-label="Next page"
          className="h-8 rounded-full px-2.5 text-xs"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
          size="sm"
          type="button"
          variant="outline"
        >
          Next <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
