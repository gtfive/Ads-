import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookies, getSupabaseConfig } from "@/lib/auth/supabase";

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get("mission_agni_access")?.value;
  if (accessToken) {
    try {
      const { url, key } = getSupabaseConfig();
      await fetch(url + "/auth/v1/logout", {
        method: "POST",
        headers: { apikey: key, Authorization: "Bearer " + accessToken },
        cache: "no-store",
      });
    } catch {
      // Local session cookies are still cleared even if remote revocation is unavailable.
    }
  }
  const response = NextResponse.json({ ok: true });
  clearSessionCookies(response);
  return response;
}
