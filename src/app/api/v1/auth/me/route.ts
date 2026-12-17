import { NextRequest, NextResponse } from "next/server";
import { verifyRequestSession } from "@/lib/auth/supabase";

export async function GET(request: NextRequest) {
  const response = NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } });
  const user = await verifyRequestSession(request, response);
  const result = NextResponse.json({
    authenticated: Boolean(user),
    user: user ? { id: user.id, email: user.email, fullName: user.user_metadata?.full_name ?? null } : null,
  }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.getAll().forEach((cookie) => result.cookies.set(cookie));
  return result;
}
