"use client";

import Link from "next/link";
import { useState } from "react";

const preferences = [
  { title: "Preferred language", detail: "Language chosen by the customer, not inferred from sensitive information.", tag: "Explicit choice" },
  { title: "Answer format", detail: "Short, detailed, step-by-step or structured responses.", tag: "Explicit choice" },
  { title: "Topic continuity", detail: "Optional project context the customer chooses to keep available.", tag: "Optional context" },
  { title: "Feature usage trends", detail: "Aggregated product usage signals with identity and retention safeguards.", tag: "Aggregated" },
];

export default function MemoryWorkspacePage() {
  const [memoryEnabled, setMemoryEnabled] = useState(false);
  const [trendEnabled, setTrendEnabled] = useState(false);
  const [retention, setRetention] = useState("30 days");
  const [notice, setNotice] = useState("");

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-7 lg:px-10">
        <Link href="/ai-assistant" className="text-xs font-semibold text-violet-700 hover:text-violet-900">← Back to Agni Assistant</Link>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.2em] text-violet-700">MISSION AGNI · CUSTOMER-CONTROLLED INTELLIGENCE</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Memory & Behaviour Workspace</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Personalize the assistant through clear choices and privacy-respecting signals—not hidden personal profiling.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">FRONTEND CONCEPT · NOT CONNECTED</span>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">CUSTOMER-CONTROLLED MEMORY</p><h2 className="mt-2 text-xl font-semibold">You decide what Agni remembers.</h2><p className="mt-2 max-w-xl text-xs leading-6 text-slate-500">Memory is off by default in this preview. A future connected version will show what is stored, why it is used and how to remove it.</p></div>
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-500">PREVIEW SETTINGS</span>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
                <div><p className="text-sm font-bold">Allow saved preferences</p><p className="mt-1 text-xs text-slate-500">Remember only information the customer chooses to save.</p></div>
                <button type="button" role="switch" aria-checked={memoryEnabled} onClick={() => { setMemoryEnabled(!memoryEnabled); setNotice("Preview only: this setting is not saved to an account or database."); }} className={`relative h-7 w-12 rounded-full transition ${memoryEnabled ? "bg-violet-700" : "bg-slate-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${memoryEnabled ? "left-6" : "left-1"}`} /></button>
              </div>
              <div className="mt-5 space-y-3">
                {preferences.map((item) => <div key={item.title} className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-slate-50 p-4"><div><h3 className="text-sm font-bold">{item.title}</h3><p className="mt-1 max-w-xl text-xs leading-5 text-slate-500">{item.detail}</p></div><span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-slate-500">{item.tag}</span></div>)}
              </div>
              {notice && <p role="status" className="mt-4 rounded-lg bg-violet-50 p-3 text-xs text-violet-800">{notice}</p>}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">BEHAVIOUR INSIGHTS</p>
              <h2 className="mt-2 text-xl font-semibold">Useful trends, not personal surveillance.</h2>
              <p className="mt-2 text-xs leading-6 text-slate-500">Use limited signals to improve product experience. Do not infer sensitive traits or use vulnerabilities to influence a customer.</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
                <div><p className="text-sm font-bold">Contribute to aggregated usage trends</p><p className="mt-1 text-xs text-slate-500">Optional product improvement signals, separated from direct identifiers where feasible.</p></div>
                <button type="button" role="switch" aria-checked={trendEnabled} onClick={() => { setTrendEnabled(!trendEnabled); setNotice("Preview only: your choice has not been stored."); }} className={`relative h-7 w-12 rounded-full transition ${trendEnabled ? "bg-violet-700" : "bg-slate-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${trendEnabled ? "left-6" : "left-1"}`} /></button>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">{[["Collect less","Only signals needed for a stated purpose."],["Aggregate early","Avoid keeping raw interaction trails unnecessarily."],["Respect choice","Provide notice, controls and withdrawal paths."]].map(([title, desc]) => <div key={title} className="rounded-xl bg-slate-50 p-4"><h3 className="text-xs font-bold">{title}</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">{desc}</p></div>)}</div>
            </div>
          </section>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">DATA LIFECYCLE</p>
              <label htmlFor="retention" className="mt-4 block text-xs font-bold">Proposed retention period</label>
              <select id="retention" value={retention} onChange={(event) => setRetention(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option>7 days</option><option>30 days</option><option>90 days</option><option>Do not retain</option></select>
              <p className="mt-3 text-[10px] leading-5 text-slate-400">Illustrative preference only. Actual retention rules must be defined by data type, purpose and applicable law.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">CUSTOMER RIGHTS</p>
              <div className="mt-4 space-y-3">{["View saved preferences", "Edit or delete saved memory", "Withdraw optional analytics consent", "Request data export or deletion"].map((item) => <div key={item} className="flex gap-2 text-xs leading-5 text-slate-600"><span className="text-emerald-700">✓</span>{item}</div>)}</div>
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-900">These controls are design placeholders. No customer records are accessed or changed in this preview.</p>
            </div>
            <div className="rounded-2xl bg-slate-900 p-5 text-white">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-300">AGNI PRINCIPLE</p>
              <p className="mt-3 text-lg font-semibold leading-7">Understand preferences. Never exploit behaviour.</p>
              <p className="mt-2 text-xs leading-5 text-slate-300">Transparent, minimal and customer-controlled personalization.</p>
            </div>
          </aside>
        </div>
        <footer className="mt-8 border-t border-slate-200 py-5 text-[10px] text-slate-400">MISSION AGNI · MEMORY & BEHAVIOUR WORKSPACE · CONCEPT ONLY · NO DATA CONNECTION</footer>
      </div>
    </main>
  );
}
