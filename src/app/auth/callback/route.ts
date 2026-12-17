import { NextRequest, NextResponse } from "next/server";
import { authRequest, safeNextPath, setSessionCookies, type AuthSession } from "@/lib/auth/supabase";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") || "signup";
  const next = safeNextPath(url.searchParams.get("next"), "/");
  if (!tokenHash) return NextResponse.redirect(new URL("/sign-in?verified=failed", url.origin));

  try {
    const response = await authRequest("verify", { token_hash: tokenHash, type });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token || !payload.refresh_token) {
      return NextResponse.redirect(new URL("/sign-in?verified=failed", url.origin));
    }
    const result = NextResponse.redirect(new URL(next, url.origin));
    setSessionCookies(result, payload as AuthSession);
    return result;
  } catch {
    return NextResponse.redirect(new URL("/sign-in?verified=failed", url.origin));
  }
}
