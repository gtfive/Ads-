"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";

export default function ReportsPage() {
  const [notice, setNotice] = useState("");

  return (
    <AppShell active="reports">
      <main>
        <PageHeader title="Reports" description="Create and download campaign performance reports." />
        <BackendNotice title="Report generation API missing" description="Report creation, scheduling, storage and export endpoints are required." />
        <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-bold text-slate-900">Create a report</h2>
            <form onSubmit={(event) => { event.preventDefault(); setNotice("Report creation is not available until the report API is implemented."); }} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="reportName" className="text-xs font-semibold text-slate-700">Report name</label><input id="reportName" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" placeholder="Monthly performance" /></div>
              <div><label htmlFor="format" className="text-xs font-semibold text-slate-700">Format</label><select id="format" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>PDF</option><option>CSV</option></select></div>
              <div><label htmlFor="from" className="text-xs font-semibold text-slate-700">Start date</label><input id="from" type="date" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div><label htmlFor="to" className="text-xs font-semibold text-slate-700">End date</label><input id="to" type="date" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div className="sm:col-span-2">
                <button type="submit" className="h-10 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white">Create report</button>
              </div>
            </form>
            {notice && <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{notice}</p>}
          </div>
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">Recent reports</h2>
            <p className="mt-3 text-xs text-slate-500">No report history is available until the reports API is connected.</p>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
