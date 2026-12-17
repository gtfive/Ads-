"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSuccess("");
    if (!token) { setError("This reset link is missing its token. Request a new one."); return; }
    if (password !== confirm) { setError("The passwords do not match."); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/v1/auth/password-reset/confirm", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "This reset link is invalid or expired.");
      setSuccess("Password updated. Sign in with your new password.");
      window.setTimeout(() => router.replace("/sign-in"), 900);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to reset your password."); }
    finally { setLoading(false); }
  }

  return <main className="flex min-h-[70vh] items-center justify-center bg-[#f5f7fb] px-4 py-12"><section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9"><Link href="/sign-in" className="text-xs font-bold text-violet-700">← Sign in</Link><p className="mt-8 text-[10px] font-extrabold tracking-[.18em] text-violet-700">ACCOUNT RECOVERY</p><h1 className="mt-2 text-3xl font-semibold">Choose a new password</h1><form onSubmit={submit} className="mt-7 space-y-4"><label className="block"><span className="text-xs font-semibold text-slate-700">New password</span><input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm" /></label><label className="block"><span className="text-xs font-semibold text-slate-700">Confirm new password</span><input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm" /></label>{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}{success && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">{success}</p>}<button disabled={loading} className="h-12 w-full rounded-xl bg-violet-700 text-sm font-bold text-white disabled:opacity-50">{loading ? "Updating…" : "Update password"}</button></form></section></main>;
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<main className="p-12 text-center text-sm text-slate-500">Loading password reset…</main>}><ResetPasswordForm /></Suspense>;
}
