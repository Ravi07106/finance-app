export const API_BASE_URL = import.meta.env.VITE_API_URL as string;

type ApiError = {
  code?: string;
  message?: string;
};

function getStoredTokens() {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");
  return { accessToken, refreshToken };
}

function setStoredTokens(tokens: { accessToken: string; refreshToken: string }) {
  localStorage.setItem("accessToken", tokens.accessToken);
  localStorage.setItem("refreshToken", tokens.refreshToken);
}

export function storeTokens(tokens: { accessToken: string; refreshToken: string }) {
  setStoredTokens(tokens);
}

async function refreshTokens(): Promise<{ accessToken: string; refreshToken: string }> {
  const { refreshToken } = getStoredTokens();
  if (!refreshToken) throw new Error("No refresh token");

  const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) throw new Error("Refresh failed");
  const data = await res.json();
  setStoredTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  retryOn401: boolean = true
): Promise<T> {
  const { accessToken } = getStoredTokens();
  const headers = new Headers(init.headers);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  if (res.status === 401 && retryOn401) {
    await refreshTokens();
    return apiFetch<T>(path, init, false);
  }

  if (!res.ok) {
    let detail = `${res.status}`;
    try {
      const err: ApiError = await res.json();
      detail = err.message || detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return (await res.json()) as T;
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

export function hasSession() {
  return !!localStorage.getItem("accessToken");
}

