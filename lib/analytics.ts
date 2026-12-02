import { apiRequest } from '@/lib/api';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api';

export type AnalyticsEventType =
  | 'page_view'
  | 'page_leave'
  | 'booking_start'
  | 'booking_step_1'
  | 'booking_step_2'
  | 'booking_submitted'
  | 'login_otp'
  | 'blog_read';

export type AnalyticsSource = 'local' | 'google_search_console';

export interface FunnelStage {
  key: string;
  label: string;
  count: number;
  dropped_from_previous: number;
  drop_off_rate: number;
  overall_rate: number;
}

export interface PageDropoffItem {
  page_path: string;
  page_title: string;
  views: number;
  unique_sessions: number;
  exits: number;
  exit_rate: number;
  avg_duration_seconds: number;
  avg_scroll_depth: number;
}

export interface UserJourneyItem {
  session_id: string;
  device_type: string;
  source: string;
  steps: string[];
  converted: boolean;
  outcome: string;
  duration_seconds: number;
  last_seen_at: string | null;
}

export interface LocalTrafficData {
  summary: {
    page_views: number;
    unique_sessions: number;
    avg_duration_seconds: number;
    bounce_rate: number;
  };
  trend: { date: string; views: number; sessions: number }[];
  top_referrers: { source: string; sessions: number }[];
  devices: { device: string; sessions: number }[];
}

export interface GscData {
  configured: boolean;
  site_url?: string;
  error?: string;
  date_range?: { start: string; end: string };
  summary?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  };
  trend?: {
    date: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }[];
  top_queries?: {
    query: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }[];
  top_pages?: {
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }[];
  devices?: {
    device: string;
    clicks: number;
    impressions: number;
  }[];
}

export interface AdminAnalyticsOverviewResponse {
  source: AnalyticsSource;
  days: number;
  local_traffic: LocalTrafficData;
  google_search_console: GscData;
  funnel: {
    stages: FunnelStage[];
    booking_conversion_rate: number;
  };
  page_dropoffs: PageDropoffItem[];
  recent_journeys: UserJourneyItem[];
}

const SESSION_KEY = 'clinic_analytics_session_id';

export function getAnalyticsSessionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  let existing = window.sessionStorage.getItem(SESSION_KEY);
  if (!existing) {
    existing =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, existing);
  }
  return existing;
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export async function trackAnalyticsEvent(payload: {
  event_type: AnalyticsEventType;
  page_path: string;
  page_title?: string;
  referrer?: string;
  duration_seconds?: number;
  scroll_depth?: number;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await apiRequest('/analytics/track', {
      method: 'POST',
      scope: 'user',
      withAuth: true,
      silent: true,
      body: {
        session_id: getAnalyticsSessionId(),
        device_type: detectDeviceType(),
        ...payload,
      },
    });
  } catch {
    // Analytics must never interrupt user flow
  }
}

export function sendAnalyticsBeacon(payload: {
  event_type: AnalyticsEventType;
  page_path: string;
  page_title?: string;
  duration_seconds?: number;
  scroll_depth?: number;
}): void {
  if (typeof window === 'undefined') return;
  const body = JSON.stringify({
    session_id: getAnalyticsSessionId(),
    device_type: detectDeviceType(),
    ...payload,
  });

  if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
    try {
      const blob = new Blob([body], { type: 'text/plain;charset=UTF-8' });
      navigator.sendBeacon(`${API_BASE_URL}/analytics/track`, blob);
      return;
    } catch {
      // fall through
    }
  }

  void trackAnalyticsEvent(payload);
}

export async function fetchAdminAnalyticsOverview(
  days: 7 | 28 | 90 = 28
): Promise<AdminAnalyticsOverviewResponse> {
  return apiRequest<AdminAnalyticsOverviewResponse>(
    `/admin/analytics/overview?days=${days}`,
    {
      scope: 'admin',
      withAuth: true,
    }
  );
}

export async function testAdminGscConnection(payload: {
  gsc_site_url?: string;
  gsc_service_account_json?: string;
}): Promise<{
  ok: boolean;
  message: string;
  permission_level?: string;
  client_email?: string;
}> {
  return apiRequest('/admin/analytics/test-gsc', {
    method: 'POST',
    scope: 'admin',
    withAuth: true,
    body: payload,
  });
}
