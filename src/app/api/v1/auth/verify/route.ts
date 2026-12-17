import { NextRequest, NextResponse } from "next/server";
import { authRequest, setSessionCookies, type AuthSession } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const tokenHash = String(body.token_hash ?? "");
    const type = String(body.type ?? "signup");
    if (!tokenHash || tokenHash.length > 2048 || !["signup", "email", "recovery", "invite", "magiclink", "email_change"].includes(type)) {
      return NextResponse.json({ message: "The verification link is invalid or expired." }, { status: 400 });
    }
    const result = await authRequest("verify", { token_hash: tokenHash, type });
    const payload = await result.json().catch(() => ({}));
    if (!result.ok || !payload.access_token || !payload.refresh_token) {
      return NextResponse.json({ message: "The verification link is invalid or expired. Request a new one." }, { status: 400 });
    }
    const response = NextResponse.json({ ok: true });
    setSessionCookies(response, payload as AuthSession);
    return response;
  } catch {
    return NextResponse.json({ message: "Verification is temporarily unavailable." }, { status: 503 });
  }
}
