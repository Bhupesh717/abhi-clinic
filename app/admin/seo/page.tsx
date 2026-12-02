"use client"

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { Globe, Loader2, Save, Upload } from "lucide-react"
import { AdminShell } from "@/components/admin/admin-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/api"
import { uploadAdminImage } from "@/lib/blogs"
import { revalidateSiteCache } from "@/lib/revalidate"
import { fetchAdminSeoPages, updateAdminPageSeo, type PageSeoRecord } from "@/lib/seo"
import { cn } from "@/lib/utils"

export default function AdminSeoPage() {
  const [pages, setPages] = useState<PageSeoRecord[]>([])
  const [selectedKey, setSelectedKey] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    page_label: "",
    meta_title: "",
    meta_description: "",
    meta_keywords: "",
    canonical_url: "",
    og_title: "",
    og_description: "",
    og_image: "",
    robots: "index, follow",
  })

  useEffect(() => {
    fetchAdminSeoPages()
      .then((list) => {
        setPages(list)
        if (list[0]) {
          selectPage(list[0])
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load SEO pages.")
      })
      .finally(() => setLoading(false))
  }, [])

  function selectPage(page: PageSeoRecord) {
    setSelectedKey(page.page_key)
    setMessage(null)
    setError(null)
    setForm({
      page_label: page.page_label || "",
      meta_title: page.meta_title || "",
      meta_description: page.meta_description || "",
      meta_keywords: page.meta_keywords || "",
      canonical_url: page.canonical_url || "",
      og_title: page.og_title || "",
      og_description: page.og_description || "",
      og_image: page.og_image || "",
      robots: page.robots || "index, follow",
    })
  }

  async function handleOgUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await uploadAdminImage(file, "seo")
      setForm((prev) => ({ ...prev, og_image: res.url }))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.")
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedKey) return
    setSaving(true)
    setMessage(null)
    setError(null)

    try {
      const res = await updateAdminPageSeo(selectedKey, form)
      setPages((prev) =>
        prev.map((p) => (p.page_key === selectedKey ? res.seo : p))
      )
      const routePath = selectedKey === "home" ? "/" : `/${selectedKey}`
      void revalidateSiteCache({
        tags: ["seo", `seo-${selectedKey}`],
        paths: [routePath],
      })
      setMessage(`SEO settings saved for "${res.seo.page_label}".`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save SEO settings.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminShell
      description="Manage meta title, description, keywords, canonical URL, robots, and OpenGraph tags page by page."
      title="Page-Wise SEO Management"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Page List */}
          <Card className="h-fit rounded-2xl border-border bg-card shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-lg text-primary">
                Website Pages
              </CardTitle>
              <CardDescription>Select a page to edit its SEO tags</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {pages.map((page) => (
                <button
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors",
                    selectedKey === page.page_key
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted text-foreground"
                  )}
                  key={page.page_key}
                  onClick={() => selectPage(page)}
                  type="button"
                >
                  <span>{page.page_label}</span>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      selectedKey === page.page_key
                        ? "text-white/80"
                        : "text-muted-foreground"
                    )}
                  >
                    /{page.page_key === "home" ? "" : page.page_key}
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* SEO Form */}
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <Globe className="size-4" />
                <CardTitle className="font-serif text-xl">
                  SEO for {form.page_label || selectedKey}
                </CardTitle>
              </div>
              <CardDescription>
                Changes reflect immediately on the live Next.js page <code>&lt;head&gt;</code> metadata.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {message && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
                  {message}
                </div>
              )}
              {error && (
                <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
                  {error}
                </div>
              )}

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Search Snippet Preview
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-[#1a0dab]">
                    {form.meta_title || "Page Title"}
                  </p>
                  <p className="truncate text-[11px] text-emerald-700">
                    https://clinic.example.com/{selectedKey === "home" ? "" : selectedKey}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {form.meta_description || "Meta description preview..."}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label className="font-semibold text-primary" htmlFor="page-meta-title">
                      Meta Title
                    </label>
                    <span className="text-muted-foreground">{form.meta_title.length}/60</span>
                  </div>
                  <Input
                    id="page-meta-title"
                    onChange={(e) => setForm((f) => ({ ...f, meta_title: e.target.value }))}
                    value={form.meta_title}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <label className="font-semibold text-primary" htmlFor="page-meta-desc">
                      Meta Description
                    </label>
                    <span className="text-muted-foreground">{form.meta_description.length}/160</span>
                  </div>
                  <Textarea
                    className="min-h-20"
                    id="page-meta-desc"
                    onChange={(e) =>
                      setForm((f) => ({ ...f, meta_description: e.target.value }))
                    }
                    value={form.meta_description}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="page-keywords">
                    Meta Keywords
                  </label>
                  <Input
                    id="page-keywords"
                    onChange={(e) => setForm((f) => ({ ...f, meta_keywords: e.target.value }))}
                    placeholder="homeopathy clinic jaipur, family physician"
                    value={form.meta_keywords}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="page-canonical">
                      Canonical URL
                    </label>
                    <Input
                      id="page-canonical"
                      onChange={(e) =>
                        setForm((f) => ({ ...f, canonical_url: e.target.value }))
                      }
                      value={form.canonical_url}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-primary" htmlFor="page-robots">
                      Robots Directive
                    </label>
                    <select
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs"
                      id="page-robots"
                      onChange={(e) => setForm((f) => ({ ...f, robots: e.target.value }))}
                      value={form.robots}
                    >
                      <option value="index, follow">index, follow</option>
                      <option value="noindex, follow">noindex, follow</option>
                      <option value="index, nofollow">index, nofollow</option>
                      <option value="noindex, nofollow">noindex, nofollow</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-border pt-3">
                  <label className="text-xs font-semibold text-primary" htmlFor="page-og-title">
                    OpenGraph Title
                  </label>
                  <Input
                    id="page-og-title"
                    onChange={(e) => setForm((f) => ({ ...f, og_title: e.target.value }))}
                    value={form.og_title}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="page-og-desc">
                    OpenGraph Description
                  </label>
                  <Textarea
                    className="min-h-16"
                    id="page-og-desc"
                    onChange={(e) =>
                      setForm((f) => ({ ...f, og_description: e.target.value }))
                    }
                    value={form.og_description}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="page-og-image">
                    OpenGraph Image URL
                  </label>
                  <div className="flex gap-2">
                    <Input
                      className="flex-1"
                      id="page-og-image"
                      onChange={(e) => setForm((f) => ({ ...f, og_image: e.target.value }))}
                      value={form.og_image}
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold text-primary hover:bg-muted">
                      <Upload className="size-3.5" />
                      {uploading ? "..." : "Upload"}
                      <input
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={handleOgUpload}
                        type="file"
                      />
                    </label>
                  </div>
                </div>

                <Button className="rounded-full px-6" disabled={saving} type="submit">
                  {saving ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="size-4" /> Save Page SEO
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </AdminShell>
  )
}
