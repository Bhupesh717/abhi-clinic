import { apiRequest } from '@/lib/api';

export interface BlogRecord {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  category: string | null;
  read_time: string | null;
  tags: string[] | null;
  status: 'draft' | 'published';
  published_at: string | null;
  author_id: number | null;
  author_name: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  robots: string | null;
  created_at: string;
  updated_at: string;
  author?: { id: number; name: string } | null;
}

export interface PaginatedBlogs {
  data: BlogRecord[];
  current_page: number;
  last_page: number;
  total: number;
  per_page?: number;
}

export interface BlogPayload {
  title: string;
  slug?: string;
  excerpt?: string;
  content: string;
  featured_image?: string;
  category?: string;
  read_time?: string;
  tags?: string[];
  status: 'draft' | 'published';
  author_name?: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  robots?: string;
}

export async function fetchPublicBlogs(params?: {
  category?: string;
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<{ blogs: PaginatedBlogs; categories: string[] }> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params?.search) {
    query.set('search', params.search);
  }
  if (params?.page) {
    query.set('page', String(params.page));
  }
  if (params?.per_page) {
    query.set('per_page', String(params.per_page));
  }
  const qs = query.toString();
  return apiRequest<{ blogs: PaginatedBlogs; categories: string[] }>(
    `/blogs${qs ? `?${qs}` : ''}`
  );
}

export async function fetchAdminBlogs(params?: {
  status?: string;
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<PaginatedBlogs> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.search) query.set('search', params.search);
  if (params?.page) query.set('page', String(params.page));
  if (params?.per_page) query.set('per_page', String(params.per_page));
  const qs = query.toString();

  return apiRequest<PaginatedBlogs>(`/admin/blogs${qs ? `?${qs}` : ''}`, {
    scope: 'admin',
    withAuth: true,
  });
}

export async function fetchAdminBlog(id: number): Promise<BlogRecord> {
  const res = await apiRequest<{ blog: BlogRecord }>(`/admin/blogs/${id}`, {
    scope: 'admin',
    withAuth: true,
  });
  return res.blog;
}

export async function createAdminBlog(
  payload: BlogPayload
): Promise<{ message: string; blog: BlogRecord }> {
  return apiRequest<{ message: string; blog: BlogRecord }>('/admin/blogs', {
    method: 'POST',
    scope: 'admin',
    withAuth: true,
    body: payload,
  });
}

export async function updateAdminBlog(
  id: number,
  payload: BlogPayload
): Promise<{ message: string; blog: BlogRecord }> {
  return apiRequest<{ message: string; blog: BlogRecord }>(`/admin/blogs/${id}`, {
    method: 'PUT',
    scope: 'admin',
    withAuth: true,
    body: payload,
  });
}

export async function deleteAdminBlog(id: number): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/admin/blogs/${id}`, {
    method: 'DELETE',
    scope: 'admin',
    withAuth: true,
  });
}

export async function uploadAdminImage(
  file: File,
  folder: 'blogs' | 'settings' | 'seo' = 'blogs'
): Promise<{ url: string; path: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  return apiRequest<{ url: string; path: string }>('/admin/upload', {
    method: 'POST',
    scope: 'admin',
    withAuth: true,
    body: formData,
  });
}
