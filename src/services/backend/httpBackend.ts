import type { AppUser, MenuItem, Order, UserRole } from '../../types/app';
import type {
  AuthSession,
  BackendAdapter,
  BackendSnapshot,
  PlaceOrderResult
} from './types';

interface LoginResponse {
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

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function isRecoverableNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  if (error.name === 'AbortError') {
    return true;
  }

  const message = error.message.toLowerCase();
  return (
    message.includes('network request failed') ||
    message.includes('failed to fetch') ||
    message.includes('networkerror')
  );
}

export function createHttpBackend(baseUrl: string | string[]): BackendAdapter {
  let token: string | null = null;
  const configuredBaseUrls = (Array.isArray(baseUrl) ? baseUrl : [baseUrl])
    .map(normalizeBaseUrl)
    .filter(
      (value, index, all) => Boolean(value) && all.indexOf(value) === index
    );
  let activeBaseUrl = configuredBaseUrls[0] ?? '';

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers ?? {});

    if (!headers.has('Content-Type') && init.body) {
      headers.set('Content-Type', 'application/json');
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const candidateBaseUrls = [
      activeBaseUrl,
      ...configuredBaseUrls.filter((url) => url !== activeBaseUrl)
    ].filter(Boolean);

    let lastNetworkError: Error | null = null;

    try {
      for (const candidate of candidateBaseUrls) {
        const controller = new AbortController();
        const timeout = setTimeout(() => {
          controller.abort();
        }, REQUEST_TIMEOUT_MS);

        try {
          const response = await fetch(`${candidate}${withSlash(path)}`, {
            ...init,
            headers,
            signal: controller.signal
          });

          if (!response.ok) {
            const text = await response.text();
            throw new Error(text || `Request failed: ${response.status}`);
          }

          activeBaseUrl = candidate;

          if (response.status === 204) {
            return undefined as T;
          }

          return (await response.json()) as T;
        } catch (error) {
          if (!isRecoverableNetworkError(error)) {
            throw error;
          }

          lastNetworkError =
            error instanceof Error ? error : new Error(String(error));
        } finally {
          clearTimeout(timeout);
        }
      }

      throw new Error(
        `Unable to reach API. Tried: ${candidateBaseUrls.join(', ')}${lastNetworkError ? `. Last error: ${lastNetworkError.message}` : ''}`
      );
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(
          `Request timed out after ${REQUEST_TIMEOUT_MS}ms: ${path}`
        );
      }

      throw error;
    }
  }

  return {
    async login(email, role) {
      const payload = await request<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, role })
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
