import axios from 'axios';

// In-memory access token storage (never persisted to localStorage/sessionStorage).
let memoryAccessToken = null;
let refreshPromise = null;
let onUnauthorizedCallback = null;

export function setAccessToken(token) {
  memoryAccessToken = token || null;
}

export function getAccessToken() {
  return memoryAccessToken;
}

export function setOnUnauthorized(handler) {
  onUnauthorizedCallback = handler;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

function shouldSkipRefresh(url = '') {
  return SKIP_REFRESH_PATHS.some((path) => url.includes(path));
}

function normalizeError(error) {
  return {
    status: error.response?.status || 0,
    code: error.response?.data?.error?.code || 'NETWORK_ERROR',
    message:
      error.response?.data?.message ||
      error.message ||
      'Unable to reach the BlogSphere API server.',
    errors: error.response?.data?.errors || [],
    data: error.response?.data || null,
  };
}

/**
 * Shared single-flight refresh request to prevent simultaneous /auth/refresh calls.
 */
export async function executeRefreshToken() {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/auth/refresh')
      .then((res) => {
        const nextToken = res.data?.data?.accessToken || null;
        setAccessToken(nextToken);
        return res.data?.data || null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Attach Bearer access token from memory
api.interceptors.request.use(
  (config) => {
    if (memoryAccessToken) {
      config.headers.Authorization = `Bearer ${memoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 responses with single-flight refresh & no infinite retry loops
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest.url)
    ) {
      originalRequest._retry = true;
      try {
        const refreshed = await executeRefreshToken();
        if (refreshed?.accessToken) {
          originalRequest.headers.Authorization = `Bearer ${refreshed.accessToken}`;
          return api(originalRequest);
        }
      } catch {
        setAccessToken(null);
        onUnauthorizedCallback?.();
        return Promise.reject(normalizeError(error));
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

export default api;
