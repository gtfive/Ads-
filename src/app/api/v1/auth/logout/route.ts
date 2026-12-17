import { NextResponse } from "next/server";
import { clearSessionCookies } from "@/lib/auth/supabase";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  clearSessionCookies(response);
  return response;
}
