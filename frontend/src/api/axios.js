import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const REFRESH_KEY = "fintrack_refresh_token";

let accessToken = null;
let refreshPromise = null;
let onSessionExpired = null;

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

export function setSessionTokens({ AccessToken, RefreshToken }) {
  accessToken = AccessToken ?? null;
  if (RefreshToken) {
    localStorage.setItem(REFRESH_KEY, RefreshToken);
  }
}

export function getStoredRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function clearSessionTokens() {
  accessToken = null;
  localStorage.removeItem(REFRESH_KEY);
}

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

/**
 * Single-flight refresh: concurrent 401s share one POST /auth/refresh request
 * so rotating refresh tokens are never invalidated by racing retries.
 */
export async function refreshSession() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const RefreshToken = getStoredRefreshToken();
    if (!RefreshToken) return false;
    try {
      const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { RefreshToken });
      setSessionTokens(data);
      return true;
    } catch {
      clearSessionTokens();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  if (!config._skipAuth && accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const isAuthEndpoint =
      original?.url?.includes("/auth/login") ||
      original?.url?.includes("/auth/register") ||
      original?.url?.includes("/auth/refresh");

    if (status === 401 && original && !original._retry && !original._skipAuth && !isAuthEndpoint) {
      original._retry = true;
      const refreshed = await refreshSession();
      if (refreshed) {
        original.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(original);
      }
      onSessionExpired?.();
    }
    return Promise.reject(error);
  },
);
