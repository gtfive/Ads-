"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";

const reportTypes = [
  { title: "Campaign performance", detail: "Spend, reach, clicks and conversion trends.", tag: "Most used" },
  { title: "Channel comparison", detail: "Compare delivery across connected ad platforms.", tag: "Analysis" },
  { title: "Executive summary", detail: "A concise overview for stakeholders.", tag: "Overview" },
];

export default function ReportsPage() {
  const [notice, setNotice] = useState("");

  return (
    <AppShell active="reports">
      <main className="space-y-6">
        <PageHeader title="Reports & insights" description="Prepare structured campaign reports for analysis, sharing and decision-making." />
        <BackendNotice title="Report exports are not connected yet" description="Generation, scheduling, storage and PDF/CSV export need report APIs. The form below is a frontend preview and will not create or store a report." />
        <section className="grid gap-3 md:grid-cols-3">
          {reportTypes.map((report) => (
            <article key={report.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">{report.tag}</span><span className="text-slate-300">↗</span></div>
              <h2 className="mt-4 text-sm font-semibold text-slate-950">{report.title}</h2>
              <p className="mt-2 text-xs leading-5 text-slate-500">{report.detail}</p>
            </article>
          ))}
        </section>
        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">REPORT BUILDER</p><h2 className="mt-2 text-lg font-semibold text-slate-950">Configure a report</h2><p className="mt-1 text-xs text-slate-500">Choose a date range and export format.</p></div><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500">Preview</span></div>
            <form onSubmit={(event) => { event.preventDefault(); setNotice("This preview does not create a report. Report generation will be enabled when the backend API is ready."); }} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label htmlFor="reportName" className="text-xs font-semibold text-slate-700">Report name</label><input id="reportName" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" placeholder="Monthly campaign performance" /></div>
              <div><label htmlFor="format" className="text-xs font-semibold text-slate-700">Export format</label><select id="format" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-400"><option>PDF</option><option>CSV</option></select></div>
              <div><label htmlFor="reportScope" className="text-xs font-semibold text-slate-700">Report scope</label><select id="reportScope" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-400"><option>All campaigns</option><option>Selected platform</option><option>Selected campaign</option></select></div>
              <div><label htmlFor="from" className="text-xs font-semibold text-slate-700">Start date</label><input id="from" type="date" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400" /></div>
              <div><label htmlFor="to" className="text-xs font-semibold text-slate-700">End date</label><input id="to" type="date" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400" /></div>
              <div className="sm:col-span-2"><button type="submit" className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-950 px-5 text-xs font-semibold text-white transition hover:bg-indigo-700">Prepare report <span className="ml-2">→</span></button></div>
            </form>
            {notice && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{notice}</p>}
          </div>
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">REPORT LIBRARY</p><h2 className="mt-2 text-base font-semibold text-slate-950">Recent reports</h2>
            <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-9 text-center"><span className="text-2xl text-slate-300">▤</span><p className="mt-3 text-xs font-semibold text-slate-600">Nothing here yet</p><p className="mt-1 text-[11px] leading-5 text-slate-400">Your generated reports will appear here once report services are connected.</p></div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
