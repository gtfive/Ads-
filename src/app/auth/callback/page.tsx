"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  return value;
}

export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Confirming your email securely…");

  useEffect(() => {
    let active = true;
    async function complete() {
      const params = new URLSearchParams(window.location.search);
      const next = safeNext(params.get("next"));
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      const tokenHash = params.get("token_hash");
      const type = params.get("type") || "signup";

      try {
        let response: Response;
        if (accessToken && refreshToken) {
          response = await fetch("/api/v1/auth/session", {
            method: "POST", credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken }),
          });
        } else if (tokenHash) {
          response = await fetch("/api/v1/auth/verify", {
            method: "POST", credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token_hash: tokenHash, type }),
          });
        } else {
          throw new Error("This verification link is incomplete or has already been used.");
        }
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error(payload?.message || "Email verification failed.");
        if (active) window.location.replace(next);
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : "Email verification failed. Please sign in and try again.");
      }
    }
    void complete();
    return () => { active = false; };
  }, []);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#f3f6fb] px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-white bg-white p-8 text-center shadow-[0_24px_80px_rgba(20,43,82,.10)]">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 text-2xl font-black text-white">✦</div>
        <p className="mt-6 text-[10px] font-extrabold tracking-[.2em] text-blue-700">MISSION AGNI ACCOUNT</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950">Email verification</h1>
        <p role="status" className="mt-3 text-sm leading-6 text-slate-600">{message}</p>
        <Link href="/sign-in" className="mt-6 inline-flex rounded-full bg-blue-700 px-6 py-3 text-xs font-bold text-white hover:bg-blue-800">Continue to sign in</Link>
      </section>
    </main>
  );
}
