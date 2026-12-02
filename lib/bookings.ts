import { apiRequest } from '@/lib/api';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type BookingType = 'guest' | 'registered';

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
  appointment_date: string;
  appointment_time: string;
  notes: string | null;
  status: BookingStatus;
  created_at: string;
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
  appointment_date: string;
  appointment_time: string;
  notes?: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
}

export async function createBooking(
  payload: CreateBookingPayload
): Promise<{ message: string; booking: BookingRecord }> {
  return apiRequest<{ message: string; booking: BookingRecord }>('/bookings', {
    method: 'POST',
    scope: 'user',
    withAuth: true,
    body: payload,
  });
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

export async function fetchMyBookings(
  page = 1,
  perPage = 6
): Promise<PaginatedBookings> {
  const query = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });
  const res = await apiRequest<{ bookings: PaginatedBookings }>(
    `/my-bookings?${query.toString()}`,
    {
      scope: 'user',
      withAuth: true,
    }
  );
  return res.bookings;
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
