import Link from "next/link";
import { AppShell } from "@/components/app-shell";

const capabilities = [
  { title: "Cross-channel performance", description: "Compare spend, reach, clicks, conversions and efficiency across connected advertising platforms.", tag: "Core analytics" },
  { title: "Attribution & funnel analysis", description: "Understand how traffic moves from impressions and visits to qualified outcomes, with attribution caveats clearly shown.", tag: "Measurement" },
  { title: "Budget intelligence", description: "Spot pacing anomalies, concentration risk and unusual spend changes before they become expensive.", tag: "Optimization insights" },
  { title: "Creative intelligence", description: "Compare creative-level engagement, fatigue signals and format performance when source data supports it.", tag: "Creative analysis" },
  { title: "Audience & placement analysis", description: "Find audience segments, placements, regions and devices associated with stronger outcomes.", tag: "Segmentation" },
  { title: "AI analyst", description: "Turn verified metrics into plain-language findings, explain anomalies and suggest testable next steps.", tag: "Decision support" },
];

const platforms = [
  { name: "Google Ads", detail: "Search, Shopping, Display and YouTube performance" },
  { name: "Meta Ads", detail: "Facebook and Instagram campaign performance" },
  { name: "TikTok Ads", detail: "Short-form video and audience performance" },
  { name: "LinkedIn Ads", detail: "B2B audience and lead-generation performance" },
  { name: "Reddit Ads", detail: "Community and conversation-led campaign performance" },
];

const metrics = ["Spend", "Impressions", "Reach", "Clicks", "CTR", "CPC", "Conversions", "Conversion value", "CPA", "ROAS"];

export default function AnalyticsPage() {
  return (
    <AppShell active="analytics">
      <main className="space-y-7">
        <section className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-violet-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-violet-800">Mission Sky · Intelligence</span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-semibold text-amber-800">Data sources not connected</span>
          </div>
          <div className="max-w-3xl">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Marketing & Campaign Analytics</h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">One intelligence workspace for understanding paid-media performance across platforms. Import or connect verified data, compare results, investigate changes and make better marketing decisions — without creating or controlling campaigns here.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/accounts" className="inline-flex h-10 items-center rounded-xl bg-violet-700 px-4 text-xs font-bold text-white hover:bg-violet-800">Explore data sources</Link>
            <Link href="/reports" className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50">Reporting workspace</Link>
          </div>
        </section>

        <section aria-label="Analytics overview" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Connected platforms", "0", "No advertising accounts connected"],
            ["Reporting coverage", "—", "Available after data ingestion"],
            ["Tracked spend", "—", "No verified spend data yet"],
            ["Insights generated", "0", "No analysis without source data"],
          ].map(([label, value, note]) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
              <p className="mt-2 text-[11px] leading-5 text-slate-400">{note}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.8fr)]">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="text-sm font-bold text-slate-900">Performance overview</h2><p className="mt-1 text-xs text-slate-500">A unified view across all connected channels.</p></div>
              <span className="rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-semibold text-slate-500">Awaiting data</span>
            </div>
            <div className="mt-6 flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl text-slate-400 shadow-sm" aria-hidden="true">⌁</span>
              <h3 className="mt-4 text-sm font-bold text-slate-800">Your performance story starts with real data</h3>
              <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">Connect an advertising account or import a supported report. Charts and comparisons will appear only after source data has been validated.</p>
              <Link href="/accounts" className="mt-4 text-xs font-bold text-violet-700 hover:text-violet-900">Set up a data source →</Link>
            </div>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-bold text-slate-900">Analyst workflow</h2>
            <ol className="mt-5 space-y-4">
              {[
                ["01", "Connect", "Authorize a read-only platform connection or import a report."],
                ["02", "Normalize", "Align currencies, time zones, naming and metric definitions."],
                ["03", "Analyze", "Compare trends, segments, funnels and efficiency."],
                ["04", "Decide", "Review evidence-backed findings and export a report."],
              ].map(([number, title, description]) => <li key={number} className="flex gap-3"><span className="flex h-7 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-[10px] font-bold text-violet-800">{number}</span><span><strong className="block text-xs text-slate-800">{title}</strong><span className="mt-1 block text-[11px] leading-5 text-slate-500">{description}</span></span></li>)}
            </ol>
          </article>
        </section>

        <section>
          <div className="mb-4"><h2 className="text-lg font-bold text-slate-900">Analytics capabilities</h2><p className="mt-1 text-xs text-slate-500">The new workspace is built for measurement and decision support — not campaign execution.</p></div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {capabilities.map((item) => <article key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5"><span className="text-[10px] font-bold uppercase tracking-wider text-violet-700">{item.tag}</span><h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{item.description}</p></article>)}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-slate-900">Supported data sources</h2>
          <p className="mt-1 text-xs text-slate-500">Planned connectors. None are currently authenticated or supplying live data.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {platforms.map((platform) => <div key={platform.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="text-xs font-bold text-slate-800">{platform.name}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{platform.detail}</p></div><span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-500">Not connected</span></div>)}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-bold text-slate-900">Metric dictionary</h2>
          <p className="mt-1 text-xs text-slate-500">Metric coverage depends on the permissions and fields provided by each platform.</p>
          <div className="mt-4 flex flex-wrap gap-2">{metrics.map((metric) => <span key={metric} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">{metric}</span>)}</div>
        </section>
      </main>
    </AppShell>
  );
}
