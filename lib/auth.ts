import {
  apiRequest,
  clearAuthToken,
  getAuthToken,
  setAuthToken,
} from '@/lib/api';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: 'user' | 'admin';
  bookings_count?: number;
}

export interface SendOtpResponse {
  message: string;
  expires_in_minutes: number;
  dev_otp?: string;
}

export interface VerifyOtpResponse {
  message: string;
  token: string;
  linked_bookings_count: number;
  user: AuthUser;
}

export interface AdminLoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export function notifyAuthChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-changed'));
  }
}

export async function sendUserOtp(email: string): Promise<SendOtpResponse> {
  return apiRequest<SendOtpResponse>('/auth/send-otp', {
    method: 'POST',
    body: { email },
  });
}

export async function verifyUserOtp(payload: {
  email: string;
  otp: string;
  name?: string;
  phone?: string;
}): Promise<VerifyOtpResponse> {
  const res = await apiRequest<VerifyOtpResponse>('/auth/verify-otp', {
    method: 'POST',
    body: payload,
  });
  setAuthToken(res.token, 'user');
  notifyAuthChanged();
  return res;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getAuthToken('user');
  if (!token) return null;

  try {
    const res = await apiRequest<{ user: AuthUser }>('/auth/me', {
      scope: 'user',
      withAuth: true,
    });
    return res.user;
  } catch {
    clearAuthToken('user');
    return null;
  }
}

export async function updateUserProfile(payload: {
  name: string;
  phone?: string;
}): Promise<AuthUser> {
  const res = await apiRequest<{ message: string; user: AuthUser }>(
    '/auth/profile',
    {
      method: 'PUT',
      scope: 'user',
      withAuth: true,
      body: payload,
    }
  );
  notifyAuthChanged();
  return res.user;
}

export async function logoutUser(): Promise<void> {
  try {
    if (getAuthToken('user')) {
      await apiRequest('/auth/logout', {
        method: 'POST',
        scope: 'user',
        withAuth: true,
      });
    }
  } finally {
    clearAuthToken('user');
    notifyAuthChanged();
  }
}

export async function adminLogin(payload: {
  email: string;
  password: string;
}): Promise<AdminLoginResponse> {
  const res = await apiRequest<AdminLoginResponse>('/admin/login', {
    method: 'POST',
    body: payload,
  });
  setAuthToken(res.token, 'admin');
  return res;
}

export async function fetchCurrentAdmin(): Promise<AuthUser | null> {
  const token = getAuthToken('admin');
  if (!token) return null;

  try {
    const res = await apiRequest<{ user: AuthUser }>('/admin/me', {
      scope: 'admin',
      withAuth: true,
    });
    return res.user;
  } catch {
    clearAuthToken('admin');
    return null;
  }
}

export async function adminLogout(): Promise<void> {
  try {
    if (getAuthToken('admin')) {
      await apiRequest('/admin/logout', {
        method: 'POST',
        scope: 'admin',
        withAuth: true,
      });
    }
  } finally {
    clearAuthToken('admin');
  }
}
