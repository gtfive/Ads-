"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthCompletePage() {
  const router = useRouter();
  const [message, setMessage] = useState("Verifying your email and securing your account…");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function complete() {
      const query = new URLSearchParams(window.location.search);
      const requestedNext = query.get("next") || "/hub";
      const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/hub";
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const error = query.get("error_description") || hash.get("error_description");
      if (error) throw new Error("This verification link is invalid or has expired. Please request a new one.");

      const tokenHash = query.get("token_hash");
      const type = query.get("type");
      let endpoint = "";
      let body: Record<string, string | number> = {};

      if (tokenHash && type) {
        endpoint = "/api/v1/auth/verify";
        body = { token_hash: tokenHash, type };
      } else {
        const accessToken = hash.get("access_token");
        const refreshToken = hash.get("refresh_token");
        if (!accessToken || !refreshToken) {
          throw new Error("We couldn't verify this link. Please open the latest verification email or sign in again.");
        }
        endpoint = "/api/v1/auth/session";
        body = {
          access_token: accessToken,
          refresh_token: refreshToken,
          expires_in: Number(hash.get("expires_in") || 3600),
        };
      }

      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "Email verification could not be completed. Please try again.");
      if (active) {
        setMessage("Email verified. Your Mission Agni account is ready.");
        window.history.replaceState({}, document.title, "/auth/complete");
        window.setTimeout(() => router.replace(next), 900);
      }
    }

    complete().catch((cause) => {
      if (!active) return;
      setFailed(true);
      setMessage(cause instanceof Error ? cause.message : "Verification failed. Please try again.");
    });
    return () => { active = false; };
  }, [router]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#f5f7fb] px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-white bg-white p-8 text-center shadow-[0_24px_80px_rgba(20,43,82,.10)]">
        <div className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl text-2xl font-black ${failed ? "bg-rose-50 text-rose-600" : "bg-sky-50 text-sky-700"}`}>
          {failed ? "!" : "✦"}
        </div>
        <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[.2em] text-blue-700">Mission Agni account</p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{failed ? "Verification needs attention" : "Securing your account"}</h1>
        <p role="status" className="mt-3 text-sm leading-6 text-slate-500">{message}</p>
        {failed && <Link href="/sign-in" className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-bold text-white hover:bg-blue-800">Return to sign in</Link>}
      </section>
    </main>
  );
}
