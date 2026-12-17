"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");
  const [nextPath, setNextPath] = useState("/");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("next");
    if (requested && requested.startsWith("/") && !requested.startsWith("//") && !requested.includes("\\")) setNextPath(requested);
  }, []);

  const passwordStrength = useMemo(() => {
    const checks = [password.length >= 12, /[a-z]/.test(password) && /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)];
    return checks.filter(Boolean).length;
  }, [password]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const passwordValue = String(form.get("password") || "");
    if (passwordValue !== String(form.get("confirmPassword") || "")) {
      setError("Passwords do not match. Please check both fields.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: String(form.get("name") || "").trim(),
          email: String(form.get("email") || "").trim(),
          password: passwordValue,
          next: new URLSearchParams(window.location.search).get("next") || "/",
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || payload?.error || "We couldn't create your account. Please try again.");
      const verificationRequired = payload?.verificationRequired === true;
      setSuccess(payload?.message || (verificationRequired
        ? "Your account is ready. Check your email to verify your address before signing in."
        : "Your account has been created. Taking you to sign in…"));
      if (!verificationRequired) {
        const requested = new URLSearchParams(window.location.search).get("next");
        const next = requested && requested.startsWith("/") && !requested.startsWith("//") && !requested.includes("\\") ? requested : "/";
        window.setTimeout(() => router.replace(next), 800);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create your account right now.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10";
  const strengthLabel = ["Add a password", "Getting started", "Fair", "Good", "Strong"][passwordStrength];

  return (
    <main className="relative isolate flex min-h-[calc(100vh-48px)] items-center justify-center overflow-hidden bg-[#f3f6fb] px-4 py-8 sm:px-6 lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-12 h-80 w-80 rounded-full bg-sky-200/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_28px_100px_rgba(15,35,70,.14)] lg:min-h-[690px] lg:grid-cols-[.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#071a33] p-10 text-white lg:flex xl:p-14">
          <div aria-hidden="true" className="absolute -right-36 top-24 h-[28rem] w-[28rem] rounded-full border border-sky-300/15" />
          <div aria-hidden="true" className="absolute -right-20 top-48 h-80 w-80 rounded-full border border-sky-300/10" />
          <Link href="/" className="relative inline-flex w-fit items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-300 to-blue-600 text-xl font-black shadow-lg shadow-blue-950/40">✦</span>
            <span className="text-sm font-extrabold tracking-[.2em]">MISSION AGNI</span>
          </Link>

          <div className="relative max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-[10px] font-bold tracking-[.18em] text-sky-200">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" /> YOUR NEXT CHAPTER
            </span>
            <h1 className="mt-7 text-5xl font-semibold leading-[1.08] tracking-[-.045em] xl:text-[3.6rem]">
              Your future is bigger than one path.
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">
              Discover opportunities, learn useful skills and turn your ideas into something real — at your own pace.
            </p>
            <div className="mt-10 space-y-4">
              {[
                ["01", "Find a direction that fits your goal"],
                ["02", "Build skills with practical resources"],
                ["03", "Track your progress in one place"],
              ].map(([number, label]) => (
                <div key={number} className="flex items-center gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[.06] text-[11px] font-bold text-sky-200">{number}</span>
                  <span className="text-xs font-medium text-slate-200">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="relative text-[10px] font-semibold tracking-[.2em] text-slate-500">LEARN · BUILD · GROW</p>
        </aside>

        <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-[460px]">
            <Link href="/" className="mb-8 inline-flex items-center gap-3 lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 font-black text-white">✦</span>
              <span className="text-sm font-extrabold tracking-[.16em] text-slate-900">MISSION AGNI</span>
            </Link>

            <div className="mb-7">
              <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-blue-700">Create your free account</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-.045em] text-slate-950 sm:text-[2.15rem]">Start with your next step.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">One account for your goals, learning and progress.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-slate-700">Full name</span>
                <input name="name" required maxLength={120} autoComplete="name" className={inputClass} placeholder="Enter your full name" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-slate-700">Email address</span>
                <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
              </label>

              <div>
                <label htmlFor="new-password" className="text-xs font-bold text-slate-700">Create password</label>
                <div className="relative mt-2">
                  <input id="new-password" name="password" type={showPassword ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10" placeholder="At least 12 characters" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-50">{showPassword ? "Hide" : "Show"}</button>
                </div>
                <div className="mt-2 flex items-center gap-2" aria-live="polite">
                  <div className="grid flex-1 grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((step) => <span key={step} className={`h-1 rounded-full ${passwordStrength >= step ? (passwordStrength >= 3 ? "bg-emerald-500" : "bg-amber-400") : "bg-slate-200"}`} />)}
                  </div>
                  <span className="min-w-20 text-right text-[10px] font-semibold text-slate-500">{strengthLabel}</span>
                </div>
                <p className="mt-2 text-[10px] leading-4 text-slate-400">Use 12+ characters with a mix of letters, numbers and symbols. Never reuse an important password.</p>
              </div>

              <div>
                <label htmlFor="confirm-password" className="text-xs font-bold text-slate-700">Confirm password</label>
                <div className="relative mt-2">
                  <input id="confirm-password" name="confirmPassword" type={showConfirm ? "text" : "password"} required minLength={12} maxLength={128} autoComplete="new-password" className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 pr-20 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10" placeholder="Enter your password again" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"} className="absolute inset-y-0 right-3 my-auto h-8 rounded-lg px-2 text-[11px] font-bold text-blue-700 hover:bg-blue-50">{showConfirm ? "Hide" : "Show"}</button>
                </div>
              </div>

              {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
              {success && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800">{success}</p>}

              <button type="submit" disabled={loading} className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 text-sm font-bold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:from-blue-800 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-wait disabled:opacity-60">
                {loading ? "Creating your account…" : "Create my free account  →"}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-slate-200" />
              <span className="text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Secure account access</span>
              <span className="h-px flex-1 bg-slate-200" />
            </div>
            <p className="text-center text-xs text-slate-500">
              Already have an account? <Link href={"/sign-in?next=" + encodeURIComponent(nextPath)} className="font-extrabold text-blue-700 hover:text-blue-900">Sign in</Link>
            </p>
            <p className="mt-5 text-center text-[10px] leading-5 text-slate-400">Your account details are used only to create and secure your Mission Agni account.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
