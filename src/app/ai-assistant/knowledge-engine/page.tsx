"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Source = { name: string; kind: string; detail: string; scope: string };
const sampleSources: Source[] = [
  { name: "Company overview.pdf", kind: "Document", detail: "12 pages · 840 KB", scope: "Private workspace" },
  { name: "Product and services notes", kind: "Manual note", detail: "Business profile · 6 sections", scope: "Selected projects" },
  { name: "Help centre website", kind: "Website", detail: "example.com/help · URL example only", scope: "Private workspace" },
];
const stages = [
  ["01", "Add a source", "Choose a document, website, manual note or approved business profile."],
  ["02", "Prepare content", "Extract text, detect structure and let the customer review it."],
  ["03", "Create chunks", "Split content into meaningful passages with source references."],
  ["04", "Index securely", "Create embeddings and apply workspace access permissions."],
  ["05", "Retrieve with citations", "Use permitted passages and show where answers came from."],
];

export default function KnowledgeEnginePage() {
  const [filter, setFilter] = useState("All sources");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("Private workspace");
  const [notice, setNotice] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const sources = useMemo(() => sampleSources.filter((source) => (filter === "All sources" || source.kind === filter) && source.name.toLowerCase().includes(query.toLowerCase())), [filter, query]);

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/ai-assistant" className="text-xs font-semibold text-violet-700">← AI Assistant</Link>
            <p className="mt-5 text-[10px] font-extrabold tracking-[.2em] text-violet-700">MISSION AGNI · KNOWLEDGE ENGINE</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Your knowledge. Your control.</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">A customer-controlled knowledge workspace for documents, websites and business context—with permissions, traceable answers and clear data boundaries.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">FRONTEND PREVIEW · NO INDEXING</span>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[["Knowledge sources", "03", "Illustrative examples only"], ["Access scopes", "02", "Preview permission options"], ["Indexed content", "—", "No content processed"], ["Answer citations", "Ready to review", "Sample citation design"]].map(([label, value, detail]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p><p className="mt-1 text-[10px] text-slate-400">{detail}</p></div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,.8fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">SOURCE LIBRARY</p><h2 className="mt-2 text-xl font-semibold">Approved knowledge</h2><p className="mt-1 text-xs text-slate-500">Review the source list and intended access boundaries.</p></div>
              <button type="button" onClick={() => { setShowAdd(!showAdd); setNotice(""); }} className="rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-bold text-white">＋ Add source</button>
            </div>
            {showAdd && <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50 p-4"><p className="text-sm font-bold text-violet-900">Add a knowledge source</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{["Upload document", "Add website URL", "Write a manual note", "Business profile"].map((item) => <button key={item} type="button" onClick={() => setNotice(item + " is a planned workflow. Uploading, fetching and saving are disabled in this frontend preview.")} className="rounded-lg border border-violet-200 bg-white px-3 py-3 text-left text-xs font-semibold text-slate-700">{item} ↗</button>)}</div></div>}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search source names..." className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-violet-300" />
              <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs outline-none"><option>All sources</option><option>Document</option><option>Manual note</option><option>Website</option></select>
            </div>
            <div className="mt-4 space-y-3">
              {sources.map((source) => <article key={source.name} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><div className="flex items-center gap-2"><span className="rounded-md bg-violet-50 px-2 py-1 text-[9px] font-bold text-violet-700">{source.kind}</span><span className="text-[9px] font-bold text-slate-400">SAMPLE</span></div><h3 className="mt-2 text-sm font-bold">{source.name}</h3><p className="mt-1 text-[10px] text-slate-500">{source.detail}</p></div><button type="button" onClick={() => setNotice("Source management actions will be enabled after account storage and permissions are connected.")} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-600">Review / manage</button></div><div className="mt-3 flex flex-wrap items-center gap-2 text-[10px]"><span className="text-slate-400">Access scope:</span><span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600">{source.scope}</span></div></article>)}
              {sources.length === 0 && <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">No matching sources. Try another search or filter.</div>}
            </div>
            {notice && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{notice}</p>}
          </section>

          <section className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">ACCESS POLICY PREVIEW</p><h2 className="mt-2 text-lg font-semibold">Who can use this knowledge?</h2><p className="mt-1 text-xs leading-5 text-slate-500">Select a proposed default scope. This choice is not saved.</p>
              <div className="mt-4 space-y-2">{["Private workspace", "Selected projects", "Entire team"].map((item) => <label key={item} className={"flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-xs font-semibold " + (scope === item ? "border-violet-300 bg-violet-50 text-violet-900" : "border-slate-200 text-slate-600")}><input type="radio" name="scope" checked={scope === item} onChange={() => setScope(item)} className="accent-violet-700" />{item}</label>)}</div>
              <p className="mt-3 text-[10px] text-slate-400">Effective access must always be enforced server-side in a later phase.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">ANSWER PROVENANCE · SAMPLE</p><h2 className="mt-2 text-lg font-semibold">Show where answers come from.</h2>
              <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-xs leading-5 text-slate-700">“Our standard support hours are Monday to Friday.”</p><div className="mt-3 border-t border-slate-200 pt-3"><p className="text-[9px] font-bold text-violet-700">SAMPLE SOURCE 01</p><p className="mt-1 text-[10px] font-semibold text-slate-600">Help centre website · Section: Contact</p><p className="mt-1 text-[9px] text-slate-400">Illustrative citation only — not retrieved from a real source.</p></div></div>
            </div>
          </section>
        </div>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">HOW THE ENGINE WILL WORK</p><h2 className="mt-2 text-xl font-semibold">From source to grounded answer</h2></div><span className="text-[10px] text-slate-400">Conceptual pipeline · not running</span></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{stages.map(([step, title, desc]) => <div key={step} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-[10px] font-extrabold text-violet-700">{step} / STEP</p><h3 className="mt-3 text-sm font-bold">{title}</h3><p className="mt-2 text-[10px] leading-5 text-slate-500">{desc}</p></div>)}</div>
        </section>

        <section className="mt-5 grid gap-3 md:grid-cols-3">
          {[["Customer ownership", "Customers can inspect, correct, export and remove their own knowledge sources."], ["Isolation & permissions", "Each source must inherit workspace and project access rules; retrieval must re-check authorization."], ["Retention & deletion", "Define retention, deletion propagation and backup expiry before connecting real storage."]].map(([title, desc]) => <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{desc}</p></div>)}
        </section>
        <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400"><span>MISSION AGNI · KNOWLEDGE ENGINE</span><span>Frontend only · No uploads, embeddings, database or model calls</span></footer>
      </div>
    </main>
  );
}
