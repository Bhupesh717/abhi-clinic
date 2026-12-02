import type { MetadataRoute } from 'next'
import { blogPosts } from '@/lib/blog-data'

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'http://localhost:3000'
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/heart-lifestyle-care`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/booking`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms-and-conditions`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  try {
    const res = await fetch(`${API_BASE_URL}/blogs?per_page=100`, {
      next: { revalidate: 60, tags: ['blogs'] },
      signal: AbortSignal.timeout(2500),
    })

    if (res.ok) {
      const json = (await res.json()) as {
        blogs?: { data?: { slug: string; updated_at?: string; published_at?: string }[] }
      }
      const items = json.blogs?.data ?? []
      const dynamicBlogs: MetadataRoute.Sitemap = items.map((blog) => ({
        url: `${SITE_URL}/blog/${blog.slug}`,
        lastModified: blog.updated_at
          ? new Date(blog.updated_at)
          : blog.published_at
            ? new Date(blog.published_at)
            : now,
        changeFrequency: 'weekly',
        priority: 0.75,
      }))

      return [...staticRoutes, ...dynamicBlogs]
    }
  } catch {
    // Fall back to static blog posts when backend is unreachable
  }

  const fallbackBlogs: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.75,
  }))

  return [...staticRoutes, ...fallbackBlogs]
}
