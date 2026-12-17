import type { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "mission_agni_access";
const REFRESH_COOKIE = "mission_agni_refresh";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export type AuthSession = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  token_type?: string;
};

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Authentication is not configured yet.");
  return { url: url.replace(/\/$/, ""), key };
}

export async function authRequest(path: string, body: Record<string, unknown>) {
  const { url, key } = getSupabaseConfig();
  return fetch(url + "/auth/v1/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: key },
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

export function setSessionCookies(response: NextResponse, session: AuthSession) {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(ACCESS_COOKIE, session.access_token, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Math.max(60, session.expires_in ?? 3600),
  });
  response.cookies.set(REFRESH_COOKIE, session.refresh_token, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: COOKIE_MAX_AGE,
  });
}

export function clearSessionCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

async function getUser(accessToken: string) {
  const { url, key } = getSupabaseConfig();
  const response = await fetch(url + "/auth/v1/user", {
    headers: { apikey: key, Authorization: "Bearer " + accessToken },
    cache: "no-store",
  });
  if (!response.ok) return null;
  return response.json();
}

export async function verifyRequestSession(request: NextRequest, response: NextResponse) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!accessToken && !refreshToken) return null;

  if (accessToken) {
    try {
      const user = await getUser(accessToken);
      if (user?.id) return user;
    } catch {
      // Attempt refresh below; missing configuration is handled as unauthenticated.
    }
  }

  if (!refreshToken) {
    clearSessionCookies(response);
    return null;
  }

  try {
    const refreshResponse = await authRequest("token?grant_type=refresh_token", { refresh_token: refreshToken });
    const session = await refreshResponse.json();
    if (!refreshResponse.ok || !session?.access_token || !session?.refresh_token) {
      clearSessionCookies(response);
      return null;
    }
    setSessionCookies(response, session as AuthSession);
    const user = await getUser(session.access_token);
    return user?.id ? user : null;
  } catch {
    clearSessionCookies(response);
    return null;
  }
}

export function safeNextPath(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\\\")) return fallback;
  return value;
}
