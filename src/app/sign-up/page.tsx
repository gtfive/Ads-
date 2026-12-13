"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BackendNotice } from "@/components/ui/backend-notice";

export default function SignUpPage() {
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("Registration is unavailable because no registration API is implemented in this repository.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-5 py-10">
      <div className="w-full max-w-[440px] rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">A</span>
          <span className="font-bold text-slate-900">ADS</span>
        </Link>
        <h1 className="mt-8 text-3xl font-bold tracking-[-0.04em] text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Set up your workspace and campaign team.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="firstName" className="text-xs font-semibold text-slate-700">First name</label><input id="firstName" name="firstName" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" /></div>
            <div><label htmlFor="lastName" className="text-xs font-semibold text-slate-700">Last name</label><input id="lastName" name="lastName" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" /></div>
          </div>
          <div><label htmlFor="email" className="text-xs font-semibold text-slate-700">Work email</label><input id="email" name="email" type="email" autoComplete="email" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" /></div>
          <div><label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10" /></div>
          {error && <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">{error}</p>}
          <button type="submit" className="h-11 w-full rounded-lg bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800">Create account</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-500">Already have an account? <Link href="/sign-in" className="font-semibold text-emerald-700">Sign in</Link></p>
        <div className="mt-6"><BackendNotice description="Registration requires the backend account/workspace creation endpoints." /></div>
      </div>
    </main>
  );
}
