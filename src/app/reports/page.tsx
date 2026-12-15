import Link from "next/link";
import { AppShell } from "@/components/app-shell";

const reportTypes = [
  ["Executive performance", "Spend, outcomes, efficiency and period-over-period movement."],
  ["Channel comparison", "Side-by-side platform performance with normalized currencies and metric definitions."],
  ["Funnel & conversion", "Traffic quality, conversion stages and attribution limitations."],
  ["Creative & audience", "Creative formats, audience segments, placements and fatigue indicators."],
];

export default function ReportsPage() {
  return (
    <AppShell active="reports">
      <main className="space-y-6">
        <header>
          <span className="text-[10px] font-bold uppercase tracking-[.16em] text-violet-700">Marketing intelligence</span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Reports & insights</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Turn validated advertising data into clear reports for founders, marketing teams and clients.</p>
        </header>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Report generation is not connected yet.</strong> No report will be fabricated or marked as generated until verified source data and the reporting service are available.</div>
        <section className="grid gap-3 md:grid-cols-2">
          {reportTypes.map(([title, description]) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><span className="text-[10px] font-bold uppercase tracking-wider text-violet-700">Report template</span><h2 className="mt-3 text-sm font-bold text-slate-900">{title}</h2><p className="mt-2 text-xs leading-6 text-slate-500">{description}</p><span className="mt-4 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">Available after data connection</span></article>)}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-slate-900">Report history</h2>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
            <h3 className="text-sm font-semibold text-slate-800">No reports yet</h3>
            <p className="mt-2 text-xs text-slate-500">Connect a read-only advertising data source before generating a report.</p>
            <Link href="/accounts" className="mt-4 inline-flex text-xs font-bold text-violet-700">Go to data sources →</Link>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
