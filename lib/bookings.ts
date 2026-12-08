import { apiRequest, getAuthToken } from '@/lib/api';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type BookingType = 'guest' | 'registered';

export interface MedicalHistoryFileItem {
  index: number;
  name: string;
  mime: string;
  size: number;
}

export interface BookingRecord {
  id: number;
  booking_code: string;
  user_id: number | null;
  booking_type: BookingType;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  service_name: string;
  consultation_mode: string;
  consultation_fee: number;
  fee_label: string | null;
  payment_status: string;
  appointment_date: string;
  appointment_time: string;
  notes: string | null;
  medical_history: string | null;
  medical_history_files: MedicalHistoryFileItem[];
  admin_report_text: string | null;
  admin_report_files: MedicalHistoryFileItem[];
  report_added_at: string | null;
  status: BookingStatus;
  completed_at: string | null;
  created_at: string;
  updated_at?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    phone?: string | null;
  } | null;
}

export interface CreateBookingPayload {
  service_name: string;
  consultation_mode: 'Online consultation' | 'In-clinic consultation';
  consultation_fee?: number;
  appointment_date: string;
  appointment_time: string;
  notes?: string;
  medical_history?: string;
  medical_history_files?: File[];
  guest_name: string;
  guest_email: string;
  guest_phone: string;
}

export async function createBooking(
  payload: CreateBookingPayload
): Promise<{ message: string; booking: BookingRecord }> {
  const hasFiles = Boolean(payload.medical_history_files?.length);

  if (hasFiles) {
    const formData = new FormData();
    formData.append('service_name', payload.service_name);
    formData.append('consultation_mode', payload.consultation_mode);
    if (payload.consultation_fee !== undefined) {
      formData.append('consultation_fee', String(payload.consultation_fee));
    }
    formData.append('appointment_date', payload.appointment_date);
    formData.append('appointment_time', payload.appointment_time);
    formData.append('guest_name', payload.guest_name);
    formData.append('guest_email', payload.guest_email);
    formData.append('guest_phone', payload.guest_phone);
    if (payload.notes) {
      formData.append('notes', payload.notes);
    }
    if (payload.medical_history) {
      formData.append('medical_history', payload.medical_history);
    }
    payload.medical_history_files?.forEach((file) => {
      formData.append('medical_history_files[]', file);
    });

    return apiRequest<{ message: string; booking: BookingRecord }>('/bookings', {
      method: 'POST',
      scope: 'user',
      withAuth: true,
      body: formData,
    });
  }

  const { medical_history_files: _unused, ...jsonPayload } = payload;

  return apiRequest<{ message: string; booking: BookingRecord }>('/bookings', {
    method: 'POST',
    scope: 'user',
    withAuth: true,
    body: jsonPayload,
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function openMedicalHistoryFile(params: {
  fileIndex: number;
  fileName?: string;
  fileType?: 'medical_history' | 'admin_report';
  scope: 'user' | 'admin' | 'track';
  bookingId?: number;
  bookingCode?: string;
  email?: string;
}): Promise<void> {
  const headers = new Headers();
  const isAdminReport = params.fileType === 'admin_report';
  let url = '';

  if (params.scope === 'admin' && params.bookingId !== undefined) {
    const token = getAuthToken('admin');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    const segment = isAdminReport ? 'admin-report-files' : 'medical-files';
    url = `${API_BASE_URL}/admin/bookings/${params.bookingId}/${segment}/${params.fileIndex}`;
  } else if (params.scope === 'user' && params.bookingId !== undefined) {
    const token = getAuthToken('user');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    const segment = isAdminReport ? 'admin-report-files' : 'medical-files';
    url = `${API_BASE_URL}/my-bookings/${params.bookingId}/${segment}/${params.fileIndex}`;
  } else if (params.scope === 'track' && params.bookingCode && params.email) {
    const query = new URLSearchParams({
      booking_code: params.bookingCode.trim(),
      email: params.email.trim(),
      index: String(params.fileIndex),
    });
    const endpoint = isAdminReport
      ? '/bookings/track/admin-report-file'
      : '/bookings/track/medical-file';
    url = `${API_BASE_URL}${endpoint}?${query.toString()}`;
  } else {
    throw new Error('Missing parameters to download medical history file.');
  }

  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error('Could not open medical document.');
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const popup = window.open(blobUrl, '_blank', 'noopener,noreferrer');

  if (!popup) {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = params.fileName || 'medical-history';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
}

export async function trackBooking(
  bookingCode: string,
  email: string
): Promise<{ booking: BookingRecord }> {
  const params = new URLSearchParams({
    booking_code: bookingCode.trim(),
    email: email.trim(),
  });
  return apiRequest<{ booking: BookingRecord }>(
    `/bookings/track?${params.toString()}`
  );
}

export interface MyBookingsSummary {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  reports_count: number;
}

export async function fetchMyBookings(
  page = 1,
  perPage = 10,
  filters?: { status?: string; search?: string }
): Promise<{ bookings: PaginatedBookings; summary: MyBookingsSummary }> {
  const query = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });
  if (filters?.status && filters.status !== 'all') {
    query.set('status', filters.status);
  }
  if (filters?.search?.trim()) {
    query.set('search', filters.search.trim());
  }
  const res = await apiRequest<{
    bookings: PaginatedBookings;
    summary?: MyBookingsSummary;
  }>(`/my-bookings?${query.toString()}`, {
    scope: 'user',
    withAuth: true,
  });
  const fallbackSummary: MyBookingsSummary = {
    total: res.bookings.total,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    reports_count: 0,
  };
  return {
    bookings: res.bookings,
    summary: res.summary ?? fallbackSummary,
  };
}

export async function cancelMyBooking(
  id: number
): Promise<{ message: string; booking: BookingRecord }> {
  return apiRequest<{ message: string; booking: BookingRecord }>(
    `/my-bookings/${id}/cancel`,
    {
      method: 'PATCH',
      scope: 'user',
      withAuth: true,
    }
  );
}

export interface PaginatedBookings {
  data: BookingRecord[];
  current_page: number;
  last_page: number;
  total: number;
  per_page?: number;
}

export async function fetchAdminBookings(params?: {
  status?: string;
  booking_type?: string;
  search?: string;
  page?: number;
  per_page?: number;
}): Promise<PaginatedBookings> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.booking_type) query.set('booking_type', params.booking_type);
  if (params?.search) query.set('search', params.search);
  if (params?.page) query.set('page', String(params.page));
  if (params?.per_page) query.set('per_page', String(params.per_page));

  const qs = query.toString();
  return apiRequest<PaginatedBookings>(
    `/admin/bookings${qs ? `?${qs}` : ''}`,
    {
      scope: 'admin',
      withAuth: true,
    }
  );
}

export async function updateAdminBookingStatus(
  id: number,
  status: BookingStatus
): Promise<{ message: string; booking: BookingRecord }> {
  return apiRequest<{ message: string; booking: BookingRecord }>(
    `/admin/bookings/${id}/status`,
    {
      method: 'PATCH',
      scope: 'admin',
      withAuth: true,
      body: { status },
    }
  );
}

export async function saveAdminBookingReport(
  id: number,
  payload: {
    admin_report_text?: string;
    admin_report_files?: File[];
    remove_file_indices?: number[];
    mark_completed?: boolean;
  }
): Promise<{ message: string; booking: BookingRecord }> {
  const formData = new FormData();
  formData.append('admin_report_text', payload.admin_report_text ?? '');

  if (payload.mark_completed !== undefined) {
    formData.append('mark_completed', payload.mark_completed ? '1' : '0');
  }

  payload.remove_file_indices?.forEach((index) => {
    formData.append('remove_file_indices[]', String(index));
  });

  payload.admin_report_files?.forEach((file) => {
    formData.append('admin_report_files[]', file);
  });

  return apiRequest<{ message: string; booking: BookingRecord }>(
    `/admin/bookings/${id}/report`,
    {
      method: 'POST',
      scope: 'admin',
      withAuth: true,
      body: formData,
    }
  );
}
