"use client";

import { useState } from "react";

export default function OwnerAccessPage() {
  const [secretVisible, setSecretVisible] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <main className="min-h-screen bg-[#080d18] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl flex-col justify-center">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-lg font-black text-cyan-200">A.</div>
          <div>
            <p className="text-xs font-black tracking-[.22em] text-cyan-200">MISSION AGNI</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[.16em] text-slate-500">PRIVATE OWNER ACCESS</p>
          </div>
        </div>

        <div className="grid overflow-hidden rounded-[28px] border border-white/10 bg-[#101827] shadow-2xl shadow-black/30 lg:grid-cols-[1.05fr_.95fr]">
          <section className="relative overflow-hidden p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-cyan-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Restricted workspace
              </div>
              <h1 className="mt-7 max-w-lg text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Owner Control<br /><span className="text-cyan-200">Access Gateway</span></h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-400">A private entry point for the Mission Agni owner workspace. Access is designed to require a server-verified secret key, an enrolled owner identity and two-step verification.</p>

              <div className="mt-9 space-y-4">
                {[
                  ["01", "Secret key check", "Verified securely on the server"],
                  ["02", "Owner identity", "First-time registration with the approved owner email"],
                  ["03", "Two-step verification", "Mobile OTP followed by email OTP"],
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-4 rounded-2xl border border-white/8 bg-white/[.03] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-300/10 text-xs font-bold text-cyan-200">{number}</span>
                    <div><p className="text-sm font-semibold text-slate-100">{title}</p><p className="mt-1 text-xs text-slate-500">{description}</p></div>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-[11px] leading-5 text-slate-600">Face verification is intentionally not enabled in this first release. The identity flow can be extended later.</p>
            </div>
          </section>

          <section className="border-t border-white/10 bg-[#0c1422] p-7 sm:p-10 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-[.16em] text-slate-300">SECURE ENTRY</p>
              <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-200">Setup pending</span>
            </div>
            <h2 className="mt-7 text-xl font-semibold">Enter owner access key</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">The key will be checked by a protected server endpoint. It must never be stored in browser code, local storage or a public repository.</p>

            <label htmlFor="owner-secret" className="mt-8 block text-xs font-semibold text-slate-300">Secret Key</label>
            <div className="mt-2 flex h-12 items-center rounded-xl border border-white/10 bg-[#080d18] px-3 focus-within:border-cyan-300/50">
              <input id="owner-secret" type={secretVisible ? "text" : "password"} autoComplete="off" spellCheck={false} placeholder="Server-protected key verification" className="min-w-0 flex-1 border-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-600 focus:ring-0" />
              <button type="button" onClick={() => setSecretVisible((value) => !value)} className="ml-2 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-400 hover:bg-white/5 hover:text-white">{secretVisible ? "Hide" : "Show"}</button>
            </div>

            <button type="button" onClick={() => setNotice("Secure verification is not connected yet. Do not enter a real Secret Key until the server-side authentication and rate limits are implemented.")} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 text-sm font-bold text-slate-950 transition hover:bg-cyan-200">
              Continue to owner verification <span aria-hidden="true">→</span>
            </button>
            {notice && <div role="status" className="mt-4 rounded-xl border border-amber-300/20 bg-amber-300/10 p-3 text-xs leading-5 text-amber-100">{notice}</div>}

            <div className="mt-8 rounded-2xl border border-white/8 bg-white/[.03] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200"><span className="text-cyan-200">▣</span> Owner verification sequence</div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#080d18] p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Step 1</p><p className="mt-1 text-xs font-semibold">Mobile OTP</p><p className="mt-1 text-[10px] text-slate-600">Phone verification</p></div>
                <div className="rounded-xl bg-[#080d18] p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Step 2</p><p className="mt-1 text-xs font-semibold">Email OTP</p><p className="mt-1 text-[10px] text-slate-600">Owner email check</p></div>
              </div>
            </div>

            <p className="mt-6 text-center text-[10px] leading-5 text-slate-600">Private owner workspace · All access attempts will be audited after backend integration.</p>
          </section>
        </div>
        <p className="mt-6 text-center text-[10px] text-slate-700">MISSION AGNI · OWNER CONSOLE · AUTHENTICATION PROTOTYPE</p>
      </div>
    </main>
  );
}
