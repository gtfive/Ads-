"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  return value;
}

export default function SignInPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") || "").trim(),
          password: String(form.get("password") || ""),
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "Sign-in failed. Please check your details.");
      const next = safeNext(new URLSearchParams(window.location.search).get("next"));
      window.location.assign(next);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10";

  return (
    <main className="relative isolate flex min-h-[calc(100vh-48px)] items-center justify-center overflow-hidden bg-[#f3f6fb] px-4 py-8 sm:px-6 lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-12 h-80 w-80 rounded-full bg-sky-200/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />
      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_28px_100px_rgba(15,35,70,.14)] lg:min-h-[650px] lg:grid-cols-[.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#071a33] p-10 text-white lg:flex xl:p-14">
          <div aria-hidden="true" className="absolute -right-36 top-24 h-[28rem] w-[28rem] rounded-full border border-sky-300/15" />
          <Link href="/" className="relative inline-flex w-fit items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-300 to-blue-600 text-xl font-black shadow-lg">✦</span>
            <span className="text-sm font-extrabold tracking-[.2em]">MISSION AGNI</span>
          </Link>
          <div className="relative max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-[10px] font-bold tracking-[.18em] text-sky-200">ONE ACCOUNT · CONNECTED SERVICES</span>
            <h1 className="mt-7 text-5xl font-semibold leading-[1.08] tracking-[-.045em] xl:text-[3.6rem]">Your ambition deserves a powerful platform.</h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">Explore Mission Agni openly. Sign in when you are ready to use a service, save work or manage your workspace.</p>
            <div className="mt-10 space-y-4">
              {["One secure account across Mission Agni", "Your services and workspace in one place", "Private session with secure sign-out"].map((item, index) => (
                <div key={item} className="flex items-center gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[.06] text-[11px] font-bold text-sky-200">0{index + 1}</span>
                  <span className="text-xs font-medium text-slate-200">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="relative text-[10px] font-semibold tracking-[.2em] text-slate-500">MISSION AGNI · LEARN · BUILD · GROW</p>
        </aside>
        <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-[440px]">
            <Link href="/" className="mb-8 inline-flex items-center gap-3 lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 font-black text-white">✦</span>
              <span className="text-sm font-extrabold tracking-[.16em] text-slate-900">MISSION AGNI</span>
            </Link>
            <div className="mb-7">
              <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-blue-700">Secure account access</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-.045em] text-slate-950 sm:text-[2.15rem]">Welcome back.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">Sign in once to continue using your Mission Agni services.</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="text-xs font-bold text-slate-700">Email address</span>
                <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
              </label>
              <div>
                <label htmlFor="password" className="text-xs font-bold text-slate-700">Password</label>
                <div className="relative mt-2">
                  <input id="password" name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10" placeholder="Enter your password" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-50">{showPassword ? "Hide" : "Show"}</button>
                </div>
                <div className="mt-2 text-right"><Link href="/forgot-password" className="text-xs font-bold text-blue-700 hover:text-blue-900">Forgot password?</Link></div>
              </div>
              {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
              <button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-wait disabled:opacity-60">
                {loading ? "Signing you in…" : "Continue securely  →"}
              </button>
            </form>
            <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200" /><span className="text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Protected by Supabase Auth</span><span className="h-px flex-1 bg-slate-200" /></div>
            <p className="text-center text-xs text-slate-500">New to Mission Agni? <Link href="/sign-up" className="font-extrabold text-blue-700 hover:text-blue-900">Create your free account</Link></p>
            <p className="mt-5 text-center text-[10px] leading-5 text-slate-400">Your password is verified by the authentication provider and is never stored by Mission Agni.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
