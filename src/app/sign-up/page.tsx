"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function SignUpPage() {
  const router=useRouter();
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [otp,setOtp]=useState("");
  const [otpSent,setOtpSent]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); setNotice("");
    try {
      const endpoint=otpSent?"/api/v1/auth/email-otp-verify":"/api/v1/auth/email-otp-send";
      const body=otpSent?{email:email.trim(),otp:otp.trim()}:{email:email.trim(),fullName:name.trim()};
      const response=await fetch(endpoint,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(payload.message||"We couldn't complete account creation.");
      if(!otpSent){setOtpSent(true);setNotice("A one-time code has been sent. Verify it to create your Mission Agni account.");return;}
      const requestedNext=new URLSearchParams(window.location.search).get("next");
      const next=requestedNext?.startsWith("/")&&!requestedNext.startsWith("//")?requestedNext:"/hub";
      router.replace(next);router.refresh();
    } catch(cause){setError(cause instanceof Error?cause.message:"Unable to create your account right now.");}
    finally{setLoading(false);}
  }

  function social(provider:"google"|"facebook"){window.location.assign("/api/v1/auth/oauth/"+provider);}

  const input="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10";
  return (
    <main className="relative isolate flex min-h-[calc(100vh-48px)] items-center justify-center overflow-hidden bg-[#f5f7fb] px-4 py-8 sm:px-6 lg:py-12">
      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_28px_100px_rgba(15,35,70,.14)] lg:min-h-[650px] lg:grid-cols-[.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#071a33] p-10 text-white lg:flex xl:p-14">
          <Link href="/" className="relative inline-flex w-fit items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-sky-300 to-blue-600 text-xl font-black">✦</span><span className="text-sm font-extrabold tracking-[.2em]">MISSION AGNI</span></Link>
          <div className="relative max-w-md"><span className="inline-flex rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-[10px] font-bold tracking-[.18em] text-sky-200">YOUR NEXT CHAPTER</span><h1 className="mt-7 text-5xl font-semibold leading-[1.08] tracking-[-.045em]">Your future is bigger than one path.</h1><p className="mt-6 text-sm leading-7 text-slate-300">One secure identity for learning, business and technology.</p></div>
          <p className="relative text-[10px] font-semibold tracking-[.2em] text-slate-500">LEARN · BUILD · GROW</p>
        </aside>
        <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-[460px]">
            <Link href="/" className="mb-8 inline-flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-700 font-black text-white">✦</span><span className="text-sm font-extrabold tracking-[.16em] text-slate-900">MISSION AGNI</span></Link>
            <div className="mb-7"><p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-blue-700">Create your account</p><h2 className="mt-3 text-3xl font-bold tracking-[-.045em] text-slate-950">Start with your next step.</h2><p className="mt-3 text-sm leading-6 text-slate-500">No password needed. Verify your email with a one-time code.</p></div>
            <div className="mb-5 grid grid-cols-2 gap-3"><button type="button" onClick={()=>social("google")} className="h-12 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">G · Continue with Google</button><button type="button" onClick={()=>social("facebook")} className="h-12 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">f · Continue with Facebook</button></div>
            <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-slate-200"/><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">or use email</span><span className="h-px flex-1 bg-slate-200"/></div>
            <form onSubmit={submit} className="space-y-4">
              {!otpSent&&<label className="block"><span className="text-xs font-bold text-slate-700">Full name</span><input required maxLength={120} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className={input} placeholder="Enter your full name"/></label>}
              <label className="block"><span className="text-xs font-bold text-slate-700">Email address</span><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} disabled={otpSent} className={input+" disabled:bg-slate-50"} placeholder="you@example.com"/></label>
              {otpSent&&<label className="block"><span className="text-xs font-bold text-slate-700">One-time password</span><input required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={e=>setOtp(e.target.value.replace(/\\D/g,"").slice(0,8))} className={input+" tracking-[.25em]"} placeholder="Enter code from your email"/></label>}
              {error&&<p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-800">{error}</p>}
              {notice&&<p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800">{notice}</p>}
              <button type="submit" disabled={loading||!email.trim()||(!otpSent&&name.trim().length<2)||(otpSent&&otp.length<6)} className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 text-sm font-bold text-white disabled:opacity-60">{loading?"Please wait…":otpSent?"Verify OTP & create account →":"Send email OTP →"}</button>
              {otpSent&&<button type="button" onClick={()=>{setOtpSent(false);setOtp("");setNotice("");setError("");}} className="w-full text-xs font-bold text-blue-700">Change email address</button>}
            </form>
            <p className="mt-6 text-center text-xs text-slate-500">Already have an account? <Link href="/sign-in" className="font-extrabold text-blue-700">Sign in</Link></p>
          </div>
        </section>
      </div>
    </main>
  );
}
