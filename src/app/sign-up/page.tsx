"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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
        body: JSON.stringify({ name: String(form.get("name")).trim(), email: String(form.get("email")).trim(), password }),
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
    <main className="relative flex min-h-[calc(100vh-48px)] items-center justify-center overflow-hidden bg-[#f4f7fc] px-4 py-10">
      <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="relative grid w-full max-w-[1040px] overflow-hidden rounded-[30px] border border-white bg-white/90 shadow-[0_24px_80px_rgba(20,43,82,.10)] backdrop-blur-xl lg:grid-cols-[.88fr_1.12fr]">
        <section className="hidden flex-col justify-between bg-[#071a33] p-10 text-white lg:flex">
          <Link href="/" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 font-black">✦</span><span className="text-sm font-extrabold tracking-[.18em]">MISSION SKY</span></Link>
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-sky-300">ONE ACCOUNT. MANY POSSIBILITIES.</p><h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">Make room for what you can become.</h1><p className="mt-4 text-sm leading-7 text-slate-300">Create your account and bring your learning, goals and progress together.</p></div>
          <p className="text-[10px] text-slate-500">LEARN · BUILD · GROW</p>
        </section>
        <section className="p-6 sm:p-10">
          <Link href="/" className="mb-7 inline-flex items-center gap-3 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-700 font-black text-white">✦</span><span className="text-sm font-extrabold tracking-[.16em]">MISSION SKY</span></Link>
          <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-blue-700">Start your journey</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Create your account</h2>
          <p className="mt-2 text-sm text-slate-500">Free to join. Your next step starts here.</p>
          <form onSubmit={handleSubmit} className="mt-7 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2"><span className="text-xs font-bold text-slate-700">Full name</span><input name="name" required maxLength={120} autoComplete="name" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="Your full name" /></label>
            <label className="block sm:col-span-2"><span className="text-xs font-bold text-slate-700">Email address</span><input name="email" type="email" required autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="you@example.com" /></label>
            <div className="sm:col-span-2"><label htmlFor="new-password" className="text-xs font-bold text-slate-700">Create password</label><div className="relative mt-2"><input id="new-password" name="password" type={showPassword ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="At least 12 characters" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-50">{showPassword ? "Hide" : "Show"}</button></div><p className="mt-1 text-[10px] text-slate-400">Use at least 12 characters and avoid reusing another account password.</p></div>
            <div className="sm:col-span-2"><label htmlFor="confirm-password" className="text-xs font-bold text-slate-700">Confirm password</label><div className="relative mt-2"><input id="confirm-password" name="confirmPassword" type={showConfirm ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="Enter your password again" /><button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-50">{showConfirm ? "Hide" : "Show"}</button></div></div>
            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800 sm:col-span-2">{error}</p>}
            {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800 sm:col-span-2">{success}</p>}
            <button type="submit" disabled={loading} className="h-12 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-blue-700 disabled:cursor-wait disabled:opacity-60 sm:col-span-2">{loading ? "Creating account…" : "Create my free account  →"}</button>
          </form>
          <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200" /><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Or sign up with</span><span className="h-px flex-1 bg-slate-200" /></div>
          <div className="grid grid-cols-2 gap-3"><button type="button" disabled title="Google OAuth setup pending" className="h-11 rounded-xl border border-slate-200 text-xs font-bold text-slate-400">G&nbsp; Google · Soon</button><button type="button" disabled title="Facebook OAuth setup pending" className="h-11 rounded-xl border border-slate-200 text-xs font-bold text-slate-400">f&nbsp; Facebook · Soon</button></div>
          <p className="mt-3 text-center text-[10px] text-slate-400">Social sign-up activates after secure provider configuration.</p>
          <p className="mt-6 text-center text-xs text-slate-500">Already have an account? <Link href="/sign-in" className="font-extrabold text-blue-700">Sign in</Link></p>
        </section>
      </div>
    </main>
  );
}
