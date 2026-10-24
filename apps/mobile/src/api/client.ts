import { getTokens, storeTokens, clearTokens } from "../storage/tokens";

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL as string) || "";

type ApiError = { code?: string; message?: string };

async function refreshTokensFn(): Promise<{ accessToken: string; refreshToken: string }> {
  const { refreshToken } = await getTokens();
  if (!refreshToken) throw new Error("No refresh token");

  const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) throw new Error("Refresh failed");
  const data = await res.json();
  const tokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
  await storeTokens(tokens);
  return tokens;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}, retryOn401: boolean = true): Promise<T> {
  const { accessToken } = await getTokens();
  const headers = new Headers(init.headers as any);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  if (res.status === 401 && retryOn401) {
    const tokens = await refreshTokensFn();
    // Retry once with new access token (init re-used)
    return apiFetch<T>(path, init, false);
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      detail = (body as ApiError).message || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  // Handle endpoints that return no content.
  if (res.status === 204) return null as unknown as T;
  const contentType = res.headers.get("content-type");
  if (contentType && !contentType.includes("application/json")) return null as unknown as T;

  return (await res.json()) as T;
}

export async function apiDelete(path: string) {
  const { accessToken } = await getTokens();
  const headers: Record<string, string> = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { method: "DELETE", headers });
  if (!res.ok) throw new Error(`Delete failed (${res.status})`);
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export async function logoutOnServer(refreshToken: string) {
  await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  await clearTokens();
}

