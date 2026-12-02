"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type ChangeEvent, type FormEvent } from "react"
import { ArrowLeft, Globe, Loader2, Save, Upload } from "lucide-react"
import { RichTextEditor } from "@/components/admin/rich-text-editor"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/api"
import {
  createAdminBlog,
  updateAdminBlog,
  uploadAdminImage,
  type BlogPayload,
  type BlogRecord,
} from "@/lib/blogs"
import { revalidateSiteCache } from "@/lib/revalidate"
import { cn } from "@/lib/utils"

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

export function BlogEditor({ initialBlog }: { initialBlog?: BlogRecord }) {
  const router = useRouter()
  const isEditing = Boolean(initialBlog)

  const [title, setTitle] = useState(initialBlog?.title ?? "")
  const [slug, setSlug] = useState(initialBlog?.slug ?? "")
  const [autoSlug, setAutoSlug] = useState(!isEditing)
  const [category, setCategory] = useState(initialBlog?.category ?? "Heart & Lifestyle")
  const [readTime, setReadTime] = useState(initialBlog?.read_time ?? "5 min read")
  const [authorName, setAuthorName] = useState(
    initialBlog?.author_name ?? "Dr. Abhishek Kaushik (BHMS, CCCH, M.H.A.)"
  )
  const [tagsInput, setTagsInput] = useState((initialBlog?.tags ?? []).join(", "))
  const [featuredImage, setFeaturedImage] = useState(initialBlog?.featured_image ?? "")
  const [excerpt, setExcerpt] = useState(initialBlog?.excerpt ?? "")
  const [content, setContent] = useState(initialBlog?.content ?? "")
  const [status, setStatus] = useState<"draft" | "published">(
    initialBlog?.status ?? "published"
  )

  // Per-blog SEO fields captured alongside blog creation/editing
  const [metaTitle, setMetaTitle] = useState(initialBlog?.meta_title ?? "")
  const [metaDescription, setMetaDescription] = useState(initialBlog?.meta_description ?? "")
  const [metaKeywords, setMetaKeywords] = useState(initialBlog?.meta_keywords ?? "")
  const [canonicalUrl, setCanonicalUrl] = useState(initialBlog?.canonical_url ?? "")
  const [ogTitle, setOgTitle] = useState(initialBlog?.og_title ?? "")
  const [ogDescription, setOgDescription] = useState(initialBlog?.og_description ?? "")
  const [ogImage, setOgImage] = useState(initialBlog?.og_image ?? "")
  const [robots, setRobots] = useState(initialBlog?.robots ?? "index, follow")

  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle)
    if (autoSlug) {
      setSlug(slugify(nextTitle))
    }
  }

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    target: "featured" | "og"
  ) {
    const file = event.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const res = await uploadAdminImage(file, target === "og" ? "seo" : "blogs")
      if (target === "featured") {
        setFeaturedImage(res.url)
        if (!ogImage) setOgImage(res.url)
      } else {
        setOgImage(res.url)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Image upload failed.")
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    const plainText = content.replace(/<[^>]*>/g, "").trim()
    const hasImage = /<img\b/i.test(content)
    if (!plainText && !hasImage) {
      setError("Please add article content before saving.")
      return
    }

    setSaving(true)

    const payload: BlogPayload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim() || undefined,
      content,
      featured_image: featuredImage.trim() || undefined,
      category: category.trim() || undefined,
      read_time: readTime.trim() || undefined,
      tags: tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      author_name: authorName.trim() || undefined,
      meta_title: metaTitle.trim() || undefined,
      meta_description: metaDescription.trim() || undefined,
      meta_keywords: metaKeywords.trim() || undefined,
      canonical_url: canonicalUrl.trim() || undefined,
      og_title: ogTitle.trim() || undefined,
      og_description: ogDescription.trim() || undefined,
      og_image: ogImage.trim() || undefined,
      robots: robots.trim() || "index, follow",
    }

    try {
      if (isEditing && initialBlog) {
        const res = await updateAdminBlog(initialBlog.id, payload)
        void revalidateSiteCache({
          tags: ["blogs", `blog-${res.blog.slug}`],
          paths: ["/blog", `/blog/${res.blog.slug}`, "/sitemap.xml"],
        })
        setSuccess("Blog and per-blog SEO updated successfully.")
      } else {
        const res = await createAdminBlog(payload)
        void revalidateSiteCache({
          tags: ["blogs", `blog-${res.blog.slug}`],
          paths: ["/blog", `/blog/${res.blog.slug}`, "/sitemap.xml"],
        })
        router.replace(`/admin/blogs/${res.blog.id}/edit?created=1`)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save blog.")
    } finally {
      setSaving(false)
    }
  }

  const previewTitle = metaTitle.trim() || title.trim() || "Blog Post Title"
  const previewDesc =
    metaDescription.trim() ||
    excerpt.trim() ||
    "Your meta description will appear here in Google search results."

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          className={cn(buttonVariants({ size: "sm", variant: "outline" }), "rounded-full")}
          href="/admin/blogs"
        >
          <ArrowLeft className="size-3.5" /> Back to Blogs
        </Link>

        <div className="flex items-center gap-3">
          <select
            aria-label="Publish status"
            className="h-9 rounded-full border border-input bg-card px-4 text-xs font-semibold text-primary"
            onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            value={status}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <Button className="rounded-full px-5" disabled={saving} type="submit">
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="size-4" /> {isEditing ? "Update Blog & SEO" : "Publish / Save Blog & SEO"}
              </>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          {success}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
        {/* Left: Article Content */}
        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-primary">
              Blog Content
            </CardTitle>
            <CardDescription>
              Write, format, or paste content directly from Word / Google Docs, and insert resized images anywhere.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-primary" htmlFor="blog-title">
                Blog Title *
              </label>
              <Input
                id="blog-title"
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Natural Support for Fatty Liver Care"
                required
                value={title}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-primary" htmlFor="blog-slug">
                    URL Slug
                  </label>
                  <button
                    className="text-[11px] font-medium text-primary hover:underline"
                    onClick={() => {
                      setAutoSlug(false)
                      setSlug(slugify(title))
                    }}
                    type="button"
                  >
                    Regenerate
                  </button>
                </div>
                <Input
                  className="font-mono text-xs"
                  id="blog-slug"
                  onChange={(e) => {
                    setAutoSlug(false)
                    setSlug(e.target.value)
                  }}
                  placeholder="auto-generated-from-title"
                  value={slug}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="blog-category">
                  Category
                </label>
                <Input
                  id="blog-category"
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Heart & Lifestyle"
                  value={category}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="blog-read-time">
                  Read Time
                </label>
                <Input
                  id="blog-read-time"
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="5 min read"
                  value={readTime}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-primary" htmlFor="blog-author">
                  Author Name
                </label>
                <Input
                  id="blog-author"
                  onChange={(e) => setAuthorName(e.target.value)}
                  value={authorName}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-primary" htmlFor="blog-image">
                Featured Image URL or Upload
              </label>
              <div className="flex flex-wrap gap-2">
                <Input
                  className="flex-1"
                  id="blog-image"
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="/images/services/cad-heart.jpg or uploaded URL"
                  value={featuredImage}
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold text-primary hover:bg-muted">
                  <Upload className="size-3.5" />
                  {uploading ? "Uploading..." : "Upload"}
                  <input
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleImageUpload(e, "featured")}
                    type="file"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-primary" htmlFor="blog-tags">
                Tags <span className="font-normal text-muted-foreground">(comma-separated)</span>
              </label>
              <Input
                id="blog-tags"
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Homeopathy, Heart Care, Lifestyle"
                value={tagsInput}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-primary" htmlFor="blog-excerpt">
                Short Excerpt
              </label>
              <Textarea
                className="min-h-20"
                id="blog-excerpt"
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Brief summary shown on the blog listing cards..."
                value={excerpt}
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-primary">
                Full Article Content *
              </span>
              <RichTextEditor onChange={setContent} value={content} />
            </div>
          </CardContent>
        </Card>

        {/* Right: Per-Blog SEO Settings */}
        <div className="space-y-5">
          <Card className="rounded-2xl border-border bg-card shadow-none">
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <Globe className="size-4" />
                <CardTitle className="font-serif text-xl">
                  Per-Blog SEO Settings
                </CardTitle>
              </div>
              <CardDescription>
                Configure SEO metadata for this article right as you create it.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Google SERP Preview */}
              <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Search Preview
                </p>
                <p className="mt-1 truncate text-sm font-medium text-[#1a0dab]">
                  {previewTitle}
                </p>
                <p className="truncate text-[11px] text-emerald-700">
                  https://clinic.example.com/blog/{slug || "article-slug"}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {previewDesc}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label className="font-semibold text-primary" htmlFor="seo-meta-title">
                    Meta Title
                  </label>
                  <span className="text-muted-foreground">{metaTitle.length}/60</span>
                </div>
                <Input
                  id="seo-meta-title"
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="Defaults to blog title if left empty"
                  value={metaTitle}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <label className="font-semibold text-primary" htmlFor="seo-meta-desc">
                    Meta Description
                  </label>
                  <span className="text-muted-foreground">{metaDescription.length}/160</span>
                </div>
                <Textarea
                  className="min-h-20"
                  id="seo-meta-desc"
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="Defaults to excerpt if left empty"
                  value={metaDescription}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="seo-keywords">
                  Meta Keywords
                </label>
                <Input
                  id="seo-keywords"
                  onChange={(e) => setMetaKeywords(e.target.value)}
                  placeholder="homeopathy, kidney care, jaipur"
                  value={metaKeywords}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="seo-canonical">
                    Canonical URL
                  </label>
                  <Input
                    id="seo-canonical"
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder="Optional custom canonical URL"
                    value={canonicalUrl}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-primary" htmlFor="seo-robots">
                    Robots Directive
                  </label>
                  <select
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs"
                    id="seo-robots"
                    onChange={(e) => setRobots(e.target.value)}
                    value={robots}
                  >
                    <option value="index, follow">index, follow</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="index, nofollow">index, nofollow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-border pt-3">
                <label className="text-xs font-semibold text-primary" htmlFor="seo-og-title">
                  OpenGraph Title (Social Share)
                </label>
                <Input
                  id="seo-og-title"
                  onChange={(e) => setOgTitle(e.target.value)}
                  placeholder="Defaults to Meta Title"
                  value={ogTitle}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="seo-og-desc">
                  OpenGraph Description
                </label>
                <Textarea
                  className="min-h-16"
                  id="seo-og-desc"
                  onChange={(e) => setOgDescription(e.target.value)}
                  placeholder="Defaults to Meta Description"
                  value={ogDescription}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-primary" htmlFor="seo-og-image">
                  OpenGraph Image URL
                </label>
                <div className="flex gap-2">
                  <Input
                    className="flex-1"
                    id="seo-og-image"
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="Defaults to Featured Image"
                    value={ogImage}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-input bg-background px-3 py-2 text-xs font-semibold text-primary hover:bg-muted">
                    <Upload className="size-3.5" />
                    <input
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => handleImageUpload(e, "og")}
                      type="file"
                    />
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
