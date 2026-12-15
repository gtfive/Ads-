"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirmPassword"))) {
      setError("The passwords do not match.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name")).trim(),
          email: String(form.get("email")).trim(),
          password,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "Account creation failed. Please try again.");
      const verificationRequired = payload?.verificationRequired === true;
      setSuccess(payload?.message || (verificationRequired ? "Account created. Check your email to verify your address before signing in." : "Your account has been created. Continue to sign in."));
      if (!verificationRequired) window.setTimeout(() => router.replace("/sign-in"), 900);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create your account right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-48px)] items-center justify-center bg-[#f7f8fc] px-4 py-10">
      <div className="w-full max-w-[480px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <Link href="/" className="inline-flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-sky-500 font-black text-white">S</span><span className="text-sm font-extrabold tracking-[.16em] text-slate-900">MISSION SKY</span></Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-violet-700">Start your journey</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">One account to learn, build and grow across Mission Sky.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block"><span className="text-xs font-semibold text-slate-700">Full name</span><input name="name" required maxLength={120} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" placeholder="Your full name" /></label>
          <label className="block"><span className="text-xs font-semibold text-slate-700">Email address</span><input name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" placeholder="you@example.com" /></label>
          <label className="block"><span className="text-xs font-semibold text-slate-700">Password</span><input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" placeholder="At least 12 characters" /><span className="mt-1 block text-[11px] text-slate-400">Use at least 12 characters.</span></label>
          <label className="block"><span className="text-xs font-semibold text-slate-700">Confirm password</span><input name="confirmPassword" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" placeholder="Enter your password again" /></label>
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
          {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800">{success}</p>}
          <button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-violet-700 text-sm font-bold text-white hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60">{loading ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-500">Already registered? <Link href="/sign-in" className="font-bold text-violet-700">Sign in</Link></p>
        <p className="mt-6 text-center text-[11px] leading-5 text-slate-400">By creating an account, you agree to use Mission Sky responsibly and protect your sign-in credentials.</p>
      </div>
    </main>
  );
}
