"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/v1/auth/password-reset/request", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim() }) });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "We could not process the request. Try again later.");
      setMessage(payload?.message || "If an account matches that email, password reset instructions will be sent.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to submit the request."); }
    finally { setLoading(false); }
  }

  return <main className="flex min-h-[70vh] items-center justify-center bg-[#f5f7fb] px-4 py-12"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"><Link href="/sign-in" className="text-xs font-bold text-violet-700">← Back to sign in</Link><p className="mt-8 text-[10px] font-extrabold tracking-[.18em] text-violet-700">ACCOUNT RECOVERY</p><h1 className="mt-2 text-3xl font-semibold">Reset your password</h1><p className="mt-2 text-sm leading-6 text-slate-500">Enter your account email. If it matches an account, we will send reset instructions.</p><form onSubmit={submit} className="mt-7 space-y-4"><label className="block"><span className="text-xs font-semibold text-slate-700">Email address</span><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-violet-500" placeholder="you@example.com" /></label>{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}{message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-xs leading-5 text-emerald-800">{message}</p>}<button disabled={loading} className="h-12 w-full rounded-xl bg-violet-700 text-sm font-bold text-white disabled:opacity-50">{loading ? "Sending…" : "Send reset instructions"}</button></form></section></main>;
}
