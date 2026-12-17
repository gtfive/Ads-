import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "mission_agni_access";
const REFRESH_COOKIE = "mission_agni_refresh";
const COOKIE_BASE = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
const ALLOWED_TYPES = new Set(["signup", "email", "email_change", "recovery", "invite", "magiclink"]);

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const requestedNext = request.nextUrl.searchParams.get("next") || "/";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/";
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!tokenHash || !type || !ALLOWED_TYPES.has(type) || !baseUrl || !publishableKey) {
    return NextResponse.redirect(new URL("/sign-in?authError=verification_failed", request.url));
  }

  try {
    const response = await fetch(`${baseUrl.replace(/\\/$/, "")}/auth/v1/verify`, {
      method: "POST",
      cache: "no-store",
      headers: { apikey: publishableKey, "Content-Type": "application/json" },
      body: JSON.stringify({ token_hash: tokenHash, type }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token || !payload.refresh_token) {
      return NextResponse.redirect(new URL("/sign-in?authError=verification_failed", request.url));
    }

    const destination = NextResponse.redirect(new URL(next, request.url));
    destination.cookies.set(ACCESS_COOKIE, payload.access_token, {
      ...COOKIE_BASE,
      maxAge: Math.max(60, Number(payload.expires_in) || 3600),
    });
    destination.cookies.set(REFRESH_COOKIE, payload.refresh_token, {
      ...COOKIE_BASE,
      maxAge: 60 * 60 * 24 * 60,
    });
    return destination;
  } catch {
    return NextResponse.redirect(new URL("/sign-in?authError=verification_failed", request.url));
  }
}
