import axios from 'axios';
import type { TokenResponse } from '../types/auth';
import { getApiBaseUrl } from '../utils/constants';
import { clearAuthSession, getPersistentItem, saveAuthSession } from '../utils/secureStorage';

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise: Promise<TokenResponse> | null = null;

/**
 * Single-flight token refresh shared across Axios interceptors, app startup, and foreground resume.
 * Preserves stored credentials on transient network/cold-start errors; clears session ONLY on 401/403.
 */
export async function performSingleFlightRefresh(): Promise<TokenResponse> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = await getPersistentItem('refresh_token');
    if (!refreshToken) {
      const noTokErr = new Error('No refresh token available') as Error & { isMissingRefreshToken?: boolean };
      noTokErr.isMissingRefreshToken = true;
      throw noTokErr;
    }

    const response = await axios.post<TokenResponse>(
      `${getApiBaseUrl()}/auth/refresh`,
      { refresh_token: refreshToken },
      { timeout: 15_000 }
    );

    const data = response.data;
    await saveAuthSession(JSON.stringify(data.user), data.access_token, data.refresh_token);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('digikavach:session-refreshed', { detail: data }));
    }
    return data;
  })();

  try {
    return await refreshPromise;
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } })?.response?.status;
    const missingToken = Boolean((err as { isMissingRefreshToken?: boolean })?.isMissingRefreshToken);

    // Only log user out when server explicitly rejects the refresh token (401/403) or token is absent
    if (missingToken || status === 401 || status === 403) {
      await clearAuthSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('digikavach:session-expired'));
      }
    }
    throw err;
  } finally {
    refreshPromise = null;
  }
}

api.interceptors.request.use(
  async (config) => {
    config.baseURL = getApiBaseUrl();
    const token = localStorage.getItem('access_token') || (await getPersistentItem('access_token'));
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl: string = originalRequest?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/supabase') ||
      requestUrl.includes('/auth/refresh');

    if (error.response?.status === 401 && !isAuthEndpoint && !originalRequest?._retry) {
      originalRequest._retry = true;
      try {
        const refreshed = await performSingleFlightRefresh();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${refreshed.access_token}`;
        return api(originalRequest);
      } catch (refreshErr) {
        return Promise.reject(refreshErr);
      }
    }

    const status = error.response?.status;
    const isTransient = !error.response || status === 502 || status === 503 || status === 504;
    if (
      originalRequest?.method?.toLowerCase() === 'get' &&
      isTransient &&
      !originalRequest._coldRetry
    ) {
      originalRequest._coldRetry = true;
      await new Promise((r) => setTimeout(r, 600));
      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);

export default api;
