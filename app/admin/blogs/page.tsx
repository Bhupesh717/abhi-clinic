"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { Edit3, ExternalLink, Loader2, Plus, Search, Trash2 } from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { PaginationControls } from "@/components/ui/pagination-controls"
import { deleteAdminBlog, fetchAdminBlogs, type BlogRecord } from "@/lib/blogs"
import { revalidateSiteCache } from "@/lib/revalidate"
import { cn } from "@/lib/utils"

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogRecord[]>([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [search, setSearch] = useState("")
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const loadBlogs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchAdminBlogs({
        status: statusFilter,
        search: search.trim() || undefined,
        page,
        per_page: 10,
      })
      setBlogs(res.data)
      setLastPage(res.last_page)
      setTotal(res.total)
    } catch {
      setBlogs([])
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search, page])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBlogs()
    }, 200)
    return () => clearTimeout(timer)
  }, [loadBlogs])

  async function handleDelete(id: number, title: string, slug: string) {
    if (!window.confirm(`Delete "${title}"?`)) return
    setDeletingId(id)
    try {
      await deleteAdminBlog(id)
      void revalidateSiteCache({ tags: ["blogs", `blog-${slug}`], paths: ["/blog", `/blog/${slug}`, "/sitemap.xml"] })
      await loadBlogs()
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <AdminShell
      actions={
        <Link className={cn(buttonVariants({ size: "sm" }), "rounded-full")} href="/admin/blogs/new">
          <Plus className="size-4" /> Create Blog + SEO
        </Link>
      }
      description="Create, publish, and configure per-blog SEO metadata."
      title="Blogs & Per-Blog SEO"
    >
      <div className="space-y-5">
        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardContent className="flex flex-wrap items-center gap-3 pt-6">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <Input
                className="h-9 pl-9 text-sm"
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search blog title, slug, or SEO title..."
                value={search}
              />
            </div>

            <select
              aria-label="Filter blog status"
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs font-medium"
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              value={statusFilter}
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <span className="text-xs text-muted-foreground">Total: {total}</span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardHeader>
            <CardTitle className="font-serif text-lg text-primary">
              All Blog Posts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : blogs.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No blog posts yet. Click “Create Blog + SEO” to add one.
              </div>
            ) : (
              <div className="space-y-3">
                {blogs.map((blog) => (
                  <div
                    className="flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-muted/15 p-4 md:flex-row md:items-center"
                    key={blog.id}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          className={
                            blog.status === "published"
                              ? "border-emerald-200 bg-emerald-100 text-emerald-900"
                              : "border-amber-200 bg-amber-100 text-amber-900"
                          }
                          variant="outline"
                        >
                          {blog.status}
                        </Badge>
                        {blog.category && (
                          <Badge variant="secondary">{blog.category}</Badge>
                        )}
                        {blog.meta_title && (
                          <Badge variant="outline">SEO Configured</Badge>
                        )}
                      </div>
                      <p className="text-base font-semibold text-primary">
                        {blog.title}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        /blog/{blog.slug}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {blog.status === "published" && (
                        <Link
                          className={cn(
                            buttonVariants({ size: "sm", variant: "outline" }),
                            "h-8 rounded-full text-xs"
                          )}
                          href={`/blog/${blog.slug}`}
                          target="_blank"
                        >
                          <ExternalLink className="size-3.5" /> View
                        </Link>
                      )}
                      <Link
                        className={cn(
                          buttonVariants({ size: "sm", variant: "outline" }),
                          "h-8 rounded-full text-xs"
                        )}
                        href={`/admin/blogs/${blog.id}/edit`}
                      >
                        <Edit3 className="size-3.5" /> Edit & SEO
                      </Link>
                      <Button
                        className="h-8 rounded-full text-xs text-destructive hover:text-destructive"
                        disabled={deletingId === blog.id}
                        onClick={() => handleDelete(blog.id, blog.title, blog.slug)}
                        size="sm"
                        variant="outline"
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <PaginationControls
              className="mt-5"
              currentPage={page}
              lastPage={lastPage}
              onPageChange={setPage}
              perPage={10}
              total={total}
            />
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  )
}
