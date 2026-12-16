import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";

const capabilities = [
  { title: "Cross-channel overview", description: "Compare channel performance, spend pacing and outcome trends from connected reporting sources.", tag: "Analytics" },
  { title: "Funnel & attribution", description: "Understand how awareness, engagement and conversion activity relate across a customer journey.", tag: "Measurement" },
  { title: "Creative intelligence", description: "Review creative formats, messaging patterns and performance signals without changing live campaigns.", tag: "Creative" },
  { title: "Audience & placement", description: "Compare audience and placement segments where source data provides reliable breakdowns.", tag: "Audience" },
  { title: "Budget pacing", description: "Identify pacing variance and reporting gaps across approved ad accounts.", tag: "Planning" },
  { title: "AI analyst roadmap", description: "A future analysis layer for explaining trends, surfacing anomalies and drafting evidence-linked insights.", tag: "Planned" },
];

const sources = [
  { name: "Google Ads", detail: "Search, display and video campaign reporting" },
  { name: "Meta Ads", detail: "Facebook and Instagram campaign reporting" },
  { name: "TikTok Ads", detail: "Short-form video campaign reporting" },
  { name: "LinkedIn Ads", detail: "B2B campaign and audience reporting" },
  { name: "Reddit Ads", detail: "Community and interest-based campaign reporting" },
];

export default function AnalyticsPage() {
  return (
    <AppShell active="analytics">
      <main>
        <PageHeader title="Marketing Analytics Intelligence" description="A read-only workspace for understanding campaign performance, channel trends and marketing outcomes." action={<span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">Read-only workspace</span>} />
        <div className="mt-5 rounded-2xl border border-violet-200 bg-violet-50 p-5 sm:p-6">
          <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-800">MISSION SKY · INTELLIGENCE</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900">Understand performance. Make better decisions.</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">This product is designed for research and analysis—not campaign execution. No advertising account is connected in this preview, and no performance values are fabricated.</p>
          <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-violet-800">No campaign write actions</span><span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-violet-800">Source-attributed reporting</span><span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-violet-800">Data ownership first</span></div>
        </div>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/analytics/power-bi" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-amber-300 hover:shadow-sm"><span className="text-[10px] font-extrabold tracking-[.16em] text-amber-700">POWER BI</span><h2 className="mt-2 text-lg font-semibold text-slate-900">Business intelligence reports</h2><p className="mt-2 text-xs leading-5 text-slate-500">Connect Microsoft Power BI workspaces and datasets when secure OAuth integration is available.</p><span className="mt-4 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">Not connected · Open workspace →</span></Link>
          <Link href="/analytics/sql" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"><span className="text-[10px] font-extrabold tracking-[.16em] text-blue-700">SQL EXPLORER</span><h2 className="mt-2 text-lg font-semibold text-slate-900">Deeper data understanding</h2><p className="mt-2 text-xs leading-5 text-slate-500">Explore approved reporting views with a future permissioned, read-only PostgreSQL query service.</p><span className="mt-4 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-800">Database not connected · Open SQL →</span></Link>
        </section>

        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-slate-500">INTELLIGENCE WORKSPACES</p><h2 className="mt-2 text-xl font-semibold">What you can analyze</h2></div><Link href="/reports" className="text-xs font-bold text-violet-700 hover:text-violet-900">Reporting workspace →</Link></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {capabilities.map((item, index) => <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-bold text-slate-400">0{index + 1}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{item.tag}</span></div><h3 className="mt-5 text-base font-semibold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p></article>)}
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-slate-500">DATA SOURCE DIRECTORY</p><h2 className="mt-2 text-xl font-semibold">Connect reporting sources</h2><p className="mt-1 text-sm text-slate-500">Connections will be permission-scoped and read-only.</p></div><Link href="/accounts" className="text-xs font-bold text-violet-700">View source directory →</Link></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sources.map((source) => <div key={source.name} className="flex items-start gap-3 rounded-xl border border-slate-200 p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-black text-slate-600">{source.name.split(" ").map((word) => word[0]).join("")}</span><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{source.name}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{source.detail}</p><span className="mt-2 inline-flex rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">Not connected</span></div></div>)}
          </div>
        </section>
        <div className="mt-6"><BackendNotice title="Live reporting is not connected" description="OAuth, read-only ingestion, normalized metrics and report generation are still backend work. This page does not display sample performance numbers as if they were real." /></div>
      </main>
    </AppShell>
  );
}
