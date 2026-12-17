import { NextRequest, NextResponse } from "next/server";
import { authRequest, safeNextPath, setSessionCookies, type AuthSession } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    if (fullName.length < 2 || fullName.length > 120) return NextResponse.json({ message: "Please enter your full name." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    if (password.length < 12 || password.length > 128) return NextResponse.json({ message: "Use a password between 12 and 128 characters." }, { status: 400 });

    const origin = new URL(request.url).origin;
    const next = safeNextPath(typeof body.next === "string" ? body.next : "/", "/");
    const callback = new URL("/auth/callback", origin);
    callback.searchParams.set("next", next);
    const redirectTo = encodeURIComponent(callback.toString());
    const response = await authRequest("signup?redirect_to=" + redirectTo, {
      email, password, data: { full_name: fullName },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = payload.msg || payload.message || payload.error_description || "We couldn't create your account. Please check your details and try again.";
      return NextResponse.json({ message }, { status: response.status >= 500 ? 502 : 400 });
    }
    if (payload.access_token && payload.refresh_token) {
      const result = NextResponse.json({ ok: true, verificationRequired: false, message: "Your Mission Agni account is ready." });
      setSessionCookies(result, payload as AuthSession);
      return result;
    }
    return NextResponse.json({
      ok: true,
      verificationRequired: true,
      message: "Account created. Please verify your email using the link we sent before signing in.",
    });
  } catch {
    return NextResponse.json({ message: "Authentication is temporarily unavailable. Please try again." }, { status: 503 });
  }
}
