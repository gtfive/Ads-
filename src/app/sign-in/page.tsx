"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";

const authMessages: Record<string,string> = {
  account_exists: "An account already uses this email. Sign in with its existing method.",
  provider_not_configured: "This social sign-in provider is not configured yet.",
  oauth_not_configured: "Social sign-in setup is incomplete. Please try email OTP.",
  oauth_failed: "Social sign-in could not be completed. Please try again.",
  oauth_cancelled: "Sign-in was cancelled. You can try again.",
};
function AuthNotice() {
  const params = useSearchParams();
  const code = params.get("authError");
  return code ? <p role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">{authMessages[code] || authMessages.oauth_failed}</p> : null;
}

export default function SignInPage() {
  const router = useRouter();
  const [email,setEmail] = useState("");
  const [otp,setOtp] = useState("");
  const [otpSent,setOtpSent] = useState(false);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setError(""); setNotice("");
    try {
      const endpoint = otpSent ? "/api/v1/auth/email-otp-verify" : "/api/v1/auth/email-otp-send";
      const response = await fetch(endpoint,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(otpSent?{email:email.trim(),otp:otp.trim()}:{email:email.trim()})});
      const payload = await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(payload.message || "Email sign-in is temporarily unavailable.");
      if(!otpSent) { setOtpSent(true); setNotice("A one-time code has been sent. Enter it below to sign in."); return; }
      const requestedNext = new URLSearchParams(window.location.search).get("next");
      const next = requestedNext?.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/hub";
      router.replace(next); router.refresh();
    } catch(cause) { setError(cause instanceof Error?cause.message:"Unable to complete sign-in."); }
    finally { setLoading(false); }
  }

  function continueWithProvider(provider:"google"|"facebook") {
    setError(""); setNotice("");
    window.location.assign("/api/v1/auth/oauth/"+provider);
  }

  return (
    <main className="relative grid min-h-[calc(100vh-48px)] overflow-hidden bg-[#f5f7fb] lg:grid-cols-[1.02fr_.98fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#071a33] p-12 text-white lg:flex xl:p-16">
        <Link href="/" className="relative flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-xl font-black">✦</span><span className="text-sm font-extrabold tracking-[.2em]">MISSION AGNI</span></Link>
        <div className="relative max-w-xl pb-12"><span className="inline-flex rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-[10px] font-bold tracking-[.18em] text-sky-200">ONE ACCOUNT · ONE ECOSYSTEM</span><h1 className="mt-7 text-5xl font-semibold leading-[1.08] tracking-[-.04em] xl:text-6xl">Your ambition deserves a bigger sky.</h1><p className="mt-6 max-w-lg text-sm leading-7 text-slate-300">Secure access to learning, business tools and intelligent workflows.</p></div>
        <p className="relative text-[11px] text-slate-500">MISSION AGNI · LEARN · BUILD · GROW</p>
      </section>
      <section className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:px-10">
        <div className="w-full max-w-[440px]">
          <Link href="/" className="mb-8 inline-flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-700 font-black text-white">✦</span><span className="text-sm font-extrabold tracking-[.16em] text-slate-900">MISSION AGNI</span></Link>
          <div className="rounded-[28px] border border-white bg-white/90 p-6 shadow-[0_24px_80px_rgba(20,43,82,.10)] sm:p-9">
            <div className="text-center"><p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-blue-700">Welcome</p><h2 className="mt-3 text-3xl font-bold tracking-[-.04em] text-slate-950">Sign in to Mission Agni</h2><p className="mt-2 text-sm text-slate-500">Use your email OTP or a connected identity provider.</p></div>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <button type="button" onClick={()=>continueWithProvider("google")} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"><span className="text-base font-black text-blue-600">G</span> Continue with Google</button>
              <button type="button" onClick={()=>continueWithProvider("facebook")} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"><span className="text-base font-black text-blue-700">f</span> Continue with Facebook</button>
            </div>
            <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200"/><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">or continue with email</span><span className="h-px flex-1 bg-slate-200"/></div>
            <form onSubmit={submitEmail} className="space-y-4">
              <label className="block"><span className="text-xs font-bold text-slate-700">Email address</span><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} disabled={otpSent} placeholder="you@example.com" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-blue-500 disabled:bg-slate-50"/></label>
              {otpSent && <label className="block"><span className="text-xs font-bold text-slate-700">One-time password</span><input type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={8} value={otp} onChange={e=>setOtp(e.target.value.replace(/\\D/g,"").slice(0,8))} placeholder="Enter the code from your email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm tracking-[.25em] outline-none focus:border-blue-500"/></label>}
              {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
              {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800">{notice}</p>}
              <button type="submit" disabled={loading || !email.trim() || (otpSent && otp.length<6)} className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 text-sm font-bold text-white disabled:opacity-60">{loading?"Please wait…":otpSent?"Verify OTP & sign in →":"Send email OTP →"}</button>
              {otpSent && <button type="button" onClick={()=>{setOtpSent(false);setOtp("");setNotice("");setError("");}} className="w-full text-xs font-bold text-blue-700">Use a different email address</button>}
            </form>
            <p className="mt-6 text-center text-xs text-slate-500">New to Mission Agni? <Link href="/sign-up" className="font-extrabold text-blue-700">Create your account</Link></p>
            <Suspense fallback={null}><AuthNotice/></Suspense>
          </div>
          <p className="mt-5 text-center text-[10px] text-slate-400">A one-time code is required each time you sign in. Never share it.</p>
        </div>
      </section>
    </main>
  );
}
