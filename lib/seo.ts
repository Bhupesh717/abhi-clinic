import type { Metadata } from 'next';
import { apiRequest } from '@/lib/api';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api';

export interface PageSeoRecord {
  id: number;
  page_key: string;
  page_label: string;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  robots: string | null;
}

export async function getPageSeoMetadata(
  pageKey: string,
  fallback: Metadata
): Promise<Metadata> {
  try {
    const res = await fetch(`${API_BASE_URL}/seo/${encodeURIComponent(pageKey)}`, {
      next: { revalidate: 60, tags: ['seo', `seo-${pageKey}`] },
      signal: AbortSignal.timeout(2000),
    });

    if (!res.ok) return fallback;
    const json = (await res.json()) as { seo?: PageSeoRecord };
    const seo = json?.seo;
    if (!seo) return fallback;

    const title = seo.meta_title || fallback.title;
    const description = seo.meta_description || fallback.description || undefined;

    return {
      ...fallback,
      title,
      description,
      keywords: seo.meta_keywords
        ? seo.meta_keywords.split(',').map((k) => k.trim()).filter(Boolean)
        : fallback.keywords,
      alternates: seo.canonical_url
        ? { canonical: seo.canonical_url }
        : fallback.alternates,
      robots: seo.robots || fallback.robots,
      openGraph: {
        title: seo.og_title || (typeof title === 'string' ? title : undefined),
        description: seo.og_description || description,
        images: seo.og_image ? [{ url: seo.og_image }] : undefined,
      },
    };
  } catch {
    return fallback;
  }
}

export async function fetchAdminSeoPages(): Promise<PageSeoRecord[]> {
  const res = await apiRequest<{ pages: PageSeoRecord[] }>('/admin/seo', {
    scope: 'admin',
    withAuth: true,
  });
  return res.pages;
}

export async function updateAdminPageSeo(
  pageKey: string,
  payload: Partial<Omit<PageSeoRecord, 'id' | 'page_key'>>
): Promise<{ message: string; seo: PageSeoRecord }> {
  return apiRequest<{ message: string; seo: PageSeoRecord }>(
    `/admin/seo/${encodeURIComponent(pageKey)}`,
    {
      method: 'PUT',
      scope: 'admin',
      withAuth: true,
      body: payload,
    }
  );
}
