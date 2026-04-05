import type {
  AppUser,
  MenuItem,
  Order,
  UserRole
} from '../../types/app';
import type {
  AuthSession,
  BackendAdapter,
  BackendSnapshot,
  OtpRequestResult,
  PlaceOrderResult
} from './types';

interface VerifyOtpResponse {
  token: string;
  role: UserRole;
  user: Exclude<AppUser, null>;
}

interface MeResponse {
  role: UserRole;
  user: Exclude<AppUser, null>;
}

const REQUEST_TIMEOUT_MS = 8000;

function withSlash(path: string): string {
  return path.startsWith('/') ? path : `/${path}`;
}

export function createHttpBackend(baseUrl: string): BackendAdapter {
  let token: string | null = null;

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    const headers = new Headers(init.headers ?? {});

    if (!headers.has('Content-Type') && init.body) {
      headers.set('Content-Type', 'application/json');
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    try {
      const response = await fetch(`${baseUrl}${withSlash(path)}`, {
        ...init,
        headers,
        signal: controller.signal
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed: ${response.status}`);
      }

      if (response.status === 204) {
        return undefined as T;
      }

      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(
          `Request timed out after ${REQUEST_TIMEOUT_MS}ms: ${path}`
        );
      }

      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    async requestOtp(email, role) {
      const payload = await request<OtpRequestResult | void>(
        '/auth/request-otp',
        {
          method: 'POST',
          body: JSON.stringify({ email, role })
        }
      );

      return payload ?? {};
    },

    async verifyOtp(email, role, otp) {
      const payload = await request<VerifyOtpResponse>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, role, otp })
      });

      token = payload.token;
      const session: AuthSession = {
        token: payload.token,
        role: payload.role,
        user: payload.user
      };

      return session;
    },

    async hydrateSession(sessionToken) {
      token = sessionToken;

      try {
        const me = await request<MeResponse>('/auth/me', { method: 'GET' });
        return { user: me.user, role: me.role };
      } catch {
        token = null;
        return null;
      }
    },

    async getSnapshot() {
      return request<BackendSnapshot>('/snapshot', { method: 'GET' });
    },

    async placeOrder(studentId, items) {
      return request<PlaceOrderResult>('/orders', {
        method: 'POST',
        body: JSON.stringify({ studentId, items })
      });
    },

    async completeOrder(orderId) {
      return request<Order>(`/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' })
      });
    },

    async addDailyMenuItem(item) {
      return request<MenuItem>('/admin/menu/daily', {
        method: 'POST',
        body: JSON.stringify(item)
      });
    },

    async removeDailyMenuItem(id) {
      await request<void>(`/admin/menu/daily/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    },

    clearSession() {
      token = null;
    },

    async createStudent() {
      throw new Error(
        'Student enrollment is managed on the server. Ask an admin to add this account.'
      );
    }
  };
}
