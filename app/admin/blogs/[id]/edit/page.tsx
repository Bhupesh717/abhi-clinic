"use client"

import { useParams, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { BlogEditor } from "@/components/admin/blog-editor"
import { fetchAdminBlog, type BlogRecord } from "@/lib/blogs"

export default function AdminEditBlogPage() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const [blog, setBlog] = useState<BlogRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = Number(params.id)
    if (!id) return
    fetchAdminBlog(id)
      .then(setBlog)
      .catch(() => setBlog(null))
      .finally(() => setLoading(false))
  }, [params.id])

  return (
    <AdminShell
      description="Update blog content and per-blog SEO metadata."
      title="Edit Blog Post"
    >
      {searchParams.get("created") === "1" && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          Blog post and its SEO settings were created! You can continue editing below.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      ) : blog ? (
        <BlogEditor initialBlog={blog} />
      ) : (
        <p className="text-sm text-destructive">Blog post not found.</p>
      )}
    </AdminShell>
  )
}
