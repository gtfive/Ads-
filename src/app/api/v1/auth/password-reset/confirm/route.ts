import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get("mission_agni_access")?.value;
  if (!accessToken) return NextResponse.json({ message: "Your reset session has expired. Request a new link." }, { status: 401 });
  try {
    const body = await request.json();
    const password = String(body.password ?? "");
    if (password.length < 12 || password.length > 128) {
      return NextResponse.json({ message: "Use a password between 12 and 128 characters." }, { status: 400 });
    }
    const { url, key } = getSupabaseConfig();
    const response = await fetch(url + "/auth/v1/user", {
      method: "PUT",
      headers: { apikey: key, Authorization: "Bearer " + accessToken, "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
      cache: "no-store",
    });
    if (!response.ok) return NextResponse.json({ message: "The reset session is invalid or expired. Request a new link." }, { status: 401 });
    return NextResponse.json({ ok: true, message: "Password updated. Please sign in with your new password." });
  } catch {
    return NextResponse.json({ message: "Password reset is temporarily unavailable." }, { status: 503 });
  }
}
