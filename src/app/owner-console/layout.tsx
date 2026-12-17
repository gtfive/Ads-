import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Owner Console | Mission Agni",
  description: "Private owner control center for Mission Agni.",
  robots: { index: false, follow: false, noarchive: true },
};

type SupabaseUser = {
  email?: string;
  email_confirmed_at?: string | null;
  phone_confirmed_at?: string | null;
  app_metadata?: { role?: string; owner_secret_verified?: boolean; owner_email_otp_verified?: boolean };
};

export default async function OwnerConsoleLayout({ children }: { children: React.ReactNode }) {
  // Preview deployments may display the non-sensitive UI prototype for review.
  // Production remains fail-closed until owner identity and server-side access controls are configured.
  if (process.env.VERCEL_ENV === "preview") {
    return children;
  }

  const ownerConsoleEnabled = process.env.MISSION_AGNI_OWNER_CONSOLE_ENABLED === "true";
  const ownerEmail = process.env.MISSION_AGNI_OWNER_EMAIL?.trim().toLowerCase();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!ownerConsoleEnabled || !ownerEmail || !supabaseUrl || !supabaseKey) {
    redirect("/owner-access?status=setup-required");
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("mission_agni_access")?.value;
  if (!accessToken) redirect("/owner-access?status=sign-in-required");

  try {
    const response = await fetch(`${supabaseUrl.replace(/\\/+$/, "")}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!response.ok) redirect("/owner-access?status=verification-required");
    const user = (await response.json()) as SupabaseUser;
    const verifiedEmail = user.email?.trim().toLowerCase();

    if (
      verifiedEmail !== ownerEmail ||
      !user.email_confirmed_at ||
      !user.phone_confirmed_at ||
      user.app_metadata?.role !== "owner" ||
      user.app_metadata?.owner_secret_verified !== true ||
      user.app_metadata?.owner_email_otp_verified !== true
    ) {
      redirect("/owner-access?status=owner-verification-required");
    }
  } catch (error) {
    // Next.js redirect throws internally; preserve its redirect response.
    if (error && typeof error === "object" && "digest" in error) throw error;
    redirect("/owner-access?status=verification-unavailable");
  }

  return children;
}
