import { apiRequest } from '@/lib/api';
import type { BookingRecord } from '@/lib/bookings';

export interface DashboardStatsResponse {
  stats: {
    bookings: {
      total: number;
      pending: number;
      confirmed: number;
      completed: number;
      cancelled: number;
      guest: number;
      registered: number;
    };
    users: {
      registered: number;
      active: number;
      guest_contacts: number;
    };
    blogs: {
      published: number;
      draft: number;
    };
    seo_pages: number;
  };
  recent_bookings: BookingRecord[];
}

export interface AdminUserItem {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'user' | 'admin';
  is_active: boolean;
  email_verified_at: string | null;
  created_at: string;
  bookings_count: number;
}

export interface PaginatedUsers {
  data: AdminUserItem[];
  current_page: number;
  last_page: number;
  total: number;
  per_page?: number;
}

export interface GuestContactItem {
  guest_email: string;
  guest_name: string;
  guest_phone: string;
  bookings_count: number;
  last_booking_at: string;
}

export interface PaginatedGuests {
  data: GuestContactItem[];
  current_page: number;
  last_page: number;
  total: number;
  per_page?: number;
}

export type WebsiteSettingsMap = Record<string, string | null>;

export async function fetchAdminDashboard(): Promise<DashboardStatsResponse> {
  return apiRequest<DashboardStatsResponse>('/admin/dashboard', {
    scope: 'admin',
    withAuth: true,
  });
}

export async function fetchAdminUsers(params?: {
  status?: string;
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<PaginatedUsers> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.search) query.set('search', params.search);
  if (params?.page) query.set('page', String(params.page));
  if (params?.per_page) query.set('per_page', String(params.per_page));
  const qs = query.toString();

  return apiRequest<PaginatedUsers>(`/admin/users${qs ? `?${qs}` : ''}`, {
    scope: 'admin',
    withAuth: true,
  });
}

export async function fetchAdminGuests(params?: {
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<PaginatedGuests> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.page) query.set('page', String(params.page));
  if (params?.per_page) query.set('per_page', String(params.per_page));
  const qs = query.toString();

  const res = await apiRequest<{ guests: PaginatedGuests }>(
    `/admin/users/guests${qs ? `?${qs}` : ''}`,
    {
      scope: 'admin',
      withAuth: true,
    }
  );
  return res.guests;
}

export interface UserHistorySummary {
  total_bookings: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  total_fee: number;
  reports_count: number;
}

export interface GuestContactDetail {
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  first_booking_at: string | null;
  last_booking_at: string | null;
}

export async function fetchAdminUserDetail(userId: number): Promise<{
  user: AdminUserItem;
  summary?: UserHistorySummary;
  bookings: BookingRecord[];
}> {
  return apiRequest<{
    user: AdminUserItem;
    summary?: UserHistorySummary;
    bookings: BookingRecord[];
  }>(`/admin/users/${userId}`, {
    scope: 'admin',
    withAuth: true,
  });
}

export async function fetchAdminGuestDetail(email: string): Promise<{
  guest: GuestContactDetail;
  summary: UserHistorySummary;
  bookings: BookingRecord[];
}> {
  const qs = new URLSearchParams({ email }).toString();
  return apiRequest<{
    guest: GuestContactDetail;
    summary: UserHistorySummary;
    bookings: BookingRecord[];
  }>(`/admin/users/guest-detail?${qs}`, {
    scope: 'admin',
    withAuth: true,
  });
}

export async function toggleAdminUserStatus(userId: number): Promise<{
  message: string;
  user: AdminUserItem;
}> {
  return apiRequest<{ message: string; user: AdminUserItem }>(
    `/admin/users/${userId}/toggle-status`,
    {
      method: 'PATCH',
      scope: 'admin',
      withAuth: true,
    }
  );
}

let cachedPublicSettings: { data: WebsiteSettingsMap; expiresAt: number } | null = null;
let inflightSettingsPromise: Promise<WebsiteSettingsMap> | null = null;

export function clearPublicSettingsCache(): void {
  cachedPublicSettings = null;
}

export async function fetchPublicSettings(): Promise<WebsiteSettingsMap> {
  const now = Date.now();
  if (cachedPublicSettings && cachedPublicSettings.expiresAt > now) {
    return cachedPublicSettings.data;
  }

  if (!inflightSettingsPromise) {
    inflightSettingsPromise = apiRequest<{ settings: WebsiteSettingsMap }>('/settings', {
      silent: true,
    })
      .then((res) => {
        cachedPublicSettings = { data: res.settings, expiresAt: Date.now() + 60_000 };
        return res.settings;
      })
      .finally(() => {
        inflightSettingsPromise = null;
      });
  }

  return inflightSettingsPromise;
}

export async function fetchAdminSettings(): Promise<WebsiteSettingsMap> {
  const res = await apiRequest<{ settings: WebsiteSettingsMap }>(
    '/admin/settings',
    {
      scope: 'admin',
      withAuth: true,
    }
  );
  return res.settings;
}

export async function updateAdminSettings(
  settings: WebsiteSettingsMap
): Promise<{ message: string; settings: WebsiteSettingsMap }> {
  return apiRequest<{ message: string; settings: WebsiteSettingsMap }>(
    '/admin/settings',
    {
      method: 'PUT',
      scope: 'admin',
      withAuth: true,
      body: { settings },
    }
  );
}
