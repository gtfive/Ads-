"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email address…");

  useEffect(() => {
    let active = true;
    if (!token) { setState("error"); setMessage("This verification link is missing its token."); return; }
    fetch("/api/v1/auth/verify-email", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error(payload?.message || "This verification link is invalid or expired.");
        if (active) { setState("success"); setMessage(payload?.message || "Your email address is verified. You can sign in now."); }
      })
      .catch((cause) => { if (active) { setState("error"); setMessage(cause instanceof Error ? cause.message : "Unable to verify this email."); } });
    return () => { active = false; };
  }, [token]);

  return <main className="flex min-h-[70vh] items-center justify-center bg-[#f7f8fc] px-4 py-12"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full text-xl font-bold ${state === "success" ? "bg-emerald-100 text-emerald-700" : state === "error" ? "bg-rose-100 text-rose-700" : "bg-violet-100 text-violet-700"}`}>{state === "success" ? "✓" : state === "error" ? "!" : "…"}</span><h1 className="mt-5 text-2xl font-semibold">Email verification</h1><p role={state === "error" ? "alert" : "status"} className="mt-3 text-sm leading-6 text-slate-600">{message}</p><Link href="/sign-in" className="mt-6 inline-flex rounded-xl bg-violet-700 px-5 py-3 text-xs font-bold text-white">Continue to sign in</Link></section></main>;
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<main className="p-12 text-center text-sm text-slate-500">Loading verification…</main>}><VerifyEmailContent /></Suspense>;
}
