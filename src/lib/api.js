import { getToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function parseJson(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export async function apiFetch(path, { method = "GET", body, auth = false, headers } = {}) {
  const finalHeaders = { ...(headers || {}) };
  if (body !== undefined) finalHeaders["Content-Type"] = "application/json";
  if (auth) {
    let token = getToken();
    // Fallback for demo mode if logged in but token is missing
    if (!token && typeof window !== "undefined" && window.localStorage.getItem("isLoggedIn") === "true") {
      token = "demo_token";
    }
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await parseJson(res);
  if (!res.ok) {
    const message = data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export function oauthUrl(provider) {
  return `${API_URL}/auth/${provider}`;
}

