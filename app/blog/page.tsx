import type { Metadata } from "next"
import { BlogPage } from "@/components/clinic-pages"
import type { BlogRecord, PaginatedBlogs } from "@/lib/blogs"
import { getPageSeoMetadata } from "@/lib/seo"

export const revalidate = 60

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000/api"

export async function generateMetadata(): Promise<Metadata> {
  return getPageSeoMetadata("blog", {
    title: "Health Journal | Ridhi Sidhi Homeo Clinic",
    description:
      "Clinic notes and educational health updates from Ridhi Sidhi Homeo Clinic.",
  })
}

async function getInitialBlogs(): Promise<{
  blogs: PaginatedBlogs | null
  categories: string[]
}> {
  try {
    const res = await fetch(`${API_BASE_URL}/blogs?per_page=9&page=1`, {
      next: { revalidate: 60, tags: ["blogs"] },
      signal: AbortSignal.timeout(2500),
    })
    if (!res.ok) return { blogs: null, categories: [] }
    const json = (await res.json()) as {
      blogs?: PaginatedBlogs
      categories?: string[]
    }
    return {
      blogs: json.blogs ?? null,
      categories: json.categories ?? [],
    }
  } catch {
    return { blogs: null, categories: [] }
  }
}

export default async function Page() {
  const initial = await getInitialBlogs()
  const initialItems: BlogRecord[] | null = initial.blogs?.data ?? null

  return (
    <main id="main-content">
      <BlogPage
        initialBlogs={initialItems}
        initialCategories={initial.categories}
        initialLastPage={initial.blogs?.last_page ?? 1}
        initialTotal={initial.blogs?.total ?? 0}
      />
    </main>
  )
}
