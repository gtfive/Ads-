"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
        body: JSON.stringify({ email: String(form.get("email")).trim(), password: String(form.get("password")) }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "Sign-in failed. Check your details and try again.");
      router.replace("/learning/my-learning");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-[calc(100vh-48px)] bg-[#f7f8fc] lg:grid-cols-[1fr_.9fr]">
      <section className="hidden flex-col justify-between bg-[#0b1020] p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-sky-400 font-black">S</span><span className="text-sm font-extrabold tracking-[.18em]">MISSION SKY</span></Link>
        <div className="max-w-xl pb-12"><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-300">Your learning journey</p><h1 className="mt-5 text-5xl font-semibold leading-[1.06] tracking-tight">Build skills that move you forward.</h1><p className="mt-5 max-w-lg text-sm leading-7 text-slate-300">Sign in to continue learning, track your progress and keep your work in one place.</p></div>
        <p className="text-xs text-slate-500">Mission Sky · Learning Discovery</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-10 inline-flex items-center gap-3 lg:hidden"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-700 font-black text-white">S</span><span className="text-sm font-extrabold tracking-[.16em]">MISSION SKY</span></Link>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-violet-700">Welcome back</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Sign in to your account</h1>
          <p className="mt-2 text-sm text-slate-500">Use the email and password registered with Mission Sky.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block"><span className="text-xs font-semibold text-slate-700">Email address</span><input name="email" type="email" autoComplete="email" required className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" placeholder="you@example.com" /></label>
            <div><div className="flex items-center justify-between"><label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</label><Link href="/forgot-password" className="text-xs font-semibold text-violet-700 hover:text-violet-900">Forgot password?</Link></div><input id="password" name="password" type="password" autoComplete="current-password" required className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10" placeholder="Your password" /></div>
            {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
            <button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-violet-700 text-sm font-bold text-white transition hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60">{loading ? "Signing in…" : "Sign in"}</button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">New to Mission Sky? <Link href="/sign-up" className="font-bold text-violet-700 hover:text-violet-900">Create an account</Link></p>
          <p className="mt-8 text-center text-[11px] leading-5 text-slate-400">Your session is secured by the Mission Sky server. Never share your password or sign-in link.</p>
        </div>
      </section>
    </main>
  );
}
