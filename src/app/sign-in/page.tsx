"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BackendNotice } from "@/components/ui/backend-notice";

export default function SignInPage() {
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("Sign-in is unavailable because no authentication API is implemented in this repository.");
  }

  return (
    <main className="grid min-h-screen bg-[#f7f8fa] lg:grid-cols-[1fr_0.86fr]">
      <section className="hidden flex-col justify-between bg-slate-950 p-10 text-white lg:flex">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 font-bold">A</span>
          <span className="text-lg font-bold">ADS</span>
        </Link>
        <div className="max-w-xl pb-16">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Campaign intelligence</p>
          <h1 className="mt-5 text-5xl font-bold leading-[1.05] tracking-[-0.05em]">One clear view of every campaign.</h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300">Manage spend, performance and team workflows in a single secure workspace.</p>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">A</span>
            <span className="font-bold text-slate-900">ADS</span>
          </Link>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Welcome back</p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-900">Sign in to ADS</h1>
            <p className="mt-2 text-sm text-slate-500">Enter your workspace credentials.</p>
          </div>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="text-xs font-semibold text-slate-700">Work email</label>
              <input id="email" name="email" type="email" autoComplete="email" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" placeholder="you@company.com" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</label>
                <button type="button" className="text-xs font-semibold text-emerald-700">Forgot password</button>
              </div>
              <input id="password" name="password" type="password" autoComplete="current-password" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" placeholder="Enter your password" />
            </div>
            {error && <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">{error}</p>}
            <button type="submit" className="h-11 w-full rounded-lg bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800">Sign in</button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">New to ADS? <Link href="/sign-up" className="font-semibold text-emerald-700">Create an account</Link></p>
          <div className="mt-8"><BackendNotice description="Login requires the backend authentication/session endpoints and secure cookie behavior." /></div>
        </div>
      </section>
    </main>
  );
}
