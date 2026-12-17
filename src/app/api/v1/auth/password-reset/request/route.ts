import { NextRequest, NextResponse } from "next/server";
import { authRequest } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    }
    const origin = new URL(request.url).origin;
    const redirectTo = encodeURIComponent(origin + "/auth/callback?next=%2Freset-password");
    const response = await authRequest("recover?redirect_to=" + redirectTo, { email });
    if (!response.ok) {
      return NextResponse.json({ message: "If an account matches that email, password reset instructions will be sent." });
    }
    return NextResponse.json({ ok: true, message: "If an account matches that email, password reset instructions will be sent." });
  } catch {
    return NextResponse.json({ message: "Password recovery is temporarily unavailable." }, { status: 503 });
  }
}
