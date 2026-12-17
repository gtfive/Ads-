import { NextRequest, NextResponse } from "next/server";
import { authRequest, setSessionCookies, type AuthSession } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
      return NextResponse.json({ message: "Enter your email and password." }, { status: 400 });
    }
    const response = await authRequest("token?grant_type=password", { email, password });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token || !payload.refresh_token) {
      return NextResponse.json({ message: "Email or password is incorrect. If you just signed up, verify your email first." }, { status: 401 });
    }
    const result = NextResponse.json({ ok: true });
    setSessionCookies(result, payload as AuthSession);
    return result;
  } catch {
    return NextResponse.json({ message: "Sign-in is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
