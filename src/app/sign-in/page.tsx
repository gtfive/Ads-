"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [method, setMethod] = useState<"email" | "phone">("email");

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
    <main className="relative grid min-h-[calc(100vh-48px)] overflow-hidden bg-[#f4f7fc] lg:grid-cols-[1.02fr_.98fr]">
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#071a33] p-12 text-white lg:flex xl:p-16">
        <div className="absolute -right-32 top-1/4 h-96 w-96 rounded-full border border-sky-300/15" />
        <div className="absolute -right-20 top-[30%] h-72 w-72 rounded-full border border-sky-300/10" />
        <Link href="/" className="relative flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-xl font-black shadow-lg shadow-blue-950/40">✦</span><span className="text-sm font-extrabold tracking-[.2em]">MISSION SKY</span></Link>
        <div className="relative max-w-xl pb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-[10px] font-bold tracking-[.18em] text-sky-200">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1 className="mt-7 text-5xl font-semibold leading-[1.08] tracking-[-.04em] xl:text-6xl">Your ambition deserves a bigger sky.</h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-slate-300">One secure account for learning, discovering your direction and building what comes next.</p>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
            {["Learn with purpose", "Build real skills", "Grow at your pace"].map((item) => <div key={item} className="rounded-xl border border-white/10 bg-white/[.06] p-3 text-[10px] font-semibold leading-5 text-slate-200 backdrop-blur">{item}</div>)}
          </div>
        </div>
        <p className="relative text-[11px] text-slate-500">MISSION SKY · LEARN · BUILD · GROW</p>
      </section>

      <section className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:px-10">
        <div className="w-full max-w-[440px]">
          <Link href="/" className="mb-8 inline-flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 font-black text-white">✦</span><span className="text-sm font-extrabold tracking-[.16em] text-slate-900">MISSION SKY</span></Link>
          <div className="rounded-[28px] border border-white bg-white/90 p-6 shadow-[0_24px_80px_rgba(20,43,82,.10)] backdrop-blur-xl sm:p-9">
            <div className="text-center">
              <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-blue-700">Welcome back</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-.04em] text-slate-950">Sign in to Mission Sky</h2>
              <p className="mt-2 text-sm text-slate-500">Pick up right where your journey paused.</p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => setMethod("email")} className={`rounded-lg py-2.5 text-xs font-bold transition ${method === "email" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Email & password</button>
              <button type="button" onClick={() => setMethod("phone")} className={`rounded-lg py-2.5 text-xs font-bold transition ${method === "phone" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Mobile number</button>
            </div>

            {method === "email" ? <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <label className="block"><span className="text-xs font-bold text-slate-700">Email address</span><input name="email" type="email" autoComplete="email" required className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="you@example.com" /></label>
              <div><div className="flex items-center justify-between"><label htmlFor="password" className="text-xs font-bold text-slate-700">Password</label><Link href="/forgot-password" className="text-xs font-bold text-blue-700 hover:text-blue-900">Forgot password?</Link></div><div className="relative mt-2"><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10" placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-50">{showPassword ? "Hide" : "Show"}</button></div></div>
              {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
              <button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-blue-700 disabled:cursor-wait disabled:opacity-60">{loading ? "Signing in…" : "Continue securely  →"}</button>
            </form> : <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-bold text-amber-900">Mobile sign-in is being prepared</p><p className="mt-1 text-xs leading-5 text-amber-800">Phone OTP requires a verified SMS provider and backend endpoint. We will enable it only after secure OTP delivery and rate limits are configured.</p></div>}

            <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200" /><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Or continue with</span><span className="h-px flex-1 bg-slate-200" /></div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" disabled title="Google OAuth is not configured yet" className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-400 opacity-80"><span className="text-base font-black text-slate-500">G</span> Google <span className="text-[9px]">Soon</span></button>
              <button type="button" disabled title="Facebook OAuth is not configured yet" className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-400 opacity-80"><span className="text-base font-black text-slate-500">f</span> Facebook <span className="text-[9px]">Soon</span></button>
            </div>
            <p className="mt-3 text-center text-[10px] leading-5 text-slate-400">Google, Facebook and mobile OTP will appear as active options after their server-side identity providers are configured. No CAPTCHA is required in this sign-in flow.</p>
            <p className="mt-6 text-center text-xs text-slate-500">New to Mission Sky? <Link href="/sign-up" className="font-extrabold text-blue-700 hover:text-blue-900">Create your free account</Link></p>
          </div>
          <p className="mt-5 text-center text-[10px] text-slate-400">Protected account access · Never share your password or verification codes.</p>
        </div>
      </section>
    </main>
  );
}
