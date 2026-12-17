import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig, setSessionCookies, type AuthSession } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const accessToken = String(body.access_token ?? "");
    const refreshToken = String(body.refresh_token ?? "");
    if (!accessToken || !refreshToken || accessToken.length > 10000 || refreshToken.length > 10000) {
      return NextResponse.json({ message: "The verification session is incomplete." }, { status: 400 });
    }
    const { url, key } = getSupabaseConfig();
    const check = await fetch(url + "/auth/v1/user", {
      headers: { apikey: key, Authorization: "Bearer " + accessToken },
      cache: "no-store",
    });
    const user = await check.json().catch(() => null);
    if (!check.ok || !user?.id) return NextResponse.json({ message: "Email verification could not be confirmed. Please try again." }, { status: 401 });
    const response = NextResponse.json({ ok: true });
    setSessionCookies(response, { access_token: accessToken, refresh_token: refreshToken } as AuthSession);
    return response;
  } catch {
    return NextResponse.json({ message: "Verification is temporarily unavailable." }, { status: 503 });
  }
}
