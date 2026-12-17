import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { demoCampaigns, formatCompactNumber, formatCurrency } from "@/lib/demo-campaigns";

const activeCampaigns = demoCampaigns.filter((campaign) => campaign.status === "Active");
const totalSpend = demoCampaigns.reduce((sum, campaign) => sum + campaign.spend, 0);
const totalConversions = demoCampaigns.reduce((sum, campaign) => sum + campaign.conversions, 0);
const totalImpressions = demoCampaigns.reduce((sum, campaign) => sum + campaign.impressions, 0);
const averageCpa = totalConversions ? totalSpend / totalConversions : 0;
const statusCounts = ["Active", "Paused", "Draft"].map((status) => ({
  label: status,
  count: demoCampaigns.filter((campaign) => campaign.status === status).length,
}));

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="min-w-0 border-l border-slate-200 pl-4 first:border-0 first:pl-0">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-1.5 text-[25px] font-semibold tracking-[-0.045em] text-slate-950 tabular-nums">{value}</p>
      <p className="mt-1 text-[10px] text-slate-400">{note}</p>
    </div>
  );
}

function Status({ value }: { value: "Active" | "Paused" | "Draft" }) {
  const tone = value === "Active" ? "bg-emerald-500" : value === "Paused" ? "bg-amber-400" : "bg-slate-300";
  return <span className="inline-flex items-center gap-2 text-[11px] font-medium text-slate-600"><i className={`h-1.5 w-1.5 rounded-full ${tone}`} />{value}</span>;
}

function PerformanceChart() {
  return (
    <div className="mt-5">
      <div className="flex items-center gap-4 text-[10px] text-slate-500">
        <span className="inline-flex items-center gap-2"><i className="h-1.5 w-4 rounded-full bg-emerald-600" />Spend</span>
        <span className="inline-flex items-center gap-2"><i className="h-1.5 w-4 rounded-full bg-indigo-400" />Conversions index</span>
        <span className="ml-auto text-slate-400">Illustrative sample trend</span>
      </div>
      <svg viewBox="0 0 720 190" role="img" aria-label="Illustrative spend and conversion trend chart" className="mt-3 h-[190px] w-full overflow-visible">
        {[25, 65, 105, 145].map((y) => <line key={y} x1="0" x2="720" y1={y} y2={y} stroke="#edf1f3" strokeWidth="1" />)}
        <defs><linearGradient id="agni-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07865d" stopOpacity=".15" /><stop offset="1" stopColor="#07865d" stopOpacity="0" /></linearGradient></defs>
        <path d="M0 143 L60 132 L120 138 L180 101 L240 112 L300 86 L360 94 L420 63 L480 76 L540 47 L600 58 L660 26 L720 34 L720 170 L0 170Z" fill="url(#agni-area)" />
        <polyline points="0,143 60,132 120,138 180,101 240,112 300,86 360,94 420,63 480,76 540,47 600,58 660,26 720,34" fill="none" stroke="#07865d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="0,157 60,150 120,154 180,136 240,140 300,124 360,129 420,109 480,115 540,94 600,100 660,82 720,87" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5 5" />
        <circle cx="720" cy="34" r="4" fill="#fff" stroke="#07865d" strokeWidth="2" />
      </svg>
      <div className="flex justify-between text-[10px] text-slate-400"><span>30 days ago</span><span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Today</span></div>
    </div>
  );
}

export default function AdsManagementPage() {
  return (
    <AppShell active="overview">
      <main className="space-y-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.16em] text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />Agency workspace <span className="text-slate-300">/</span> Overview</div>
            <h1 className="text-[30px] font-semibold tracking-[-.05em] text-slate-950 sm:text-[34px]">Ads Management</h1>
            <p className="mt-1.5 max-w-2xl text-[13px] text-slate-500">A single command view for campaign delivery, channel health and client performance.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-9 items-center gap-2 border border-slate-200 px-3 text-[11px] font-medium text-slate-600"><span className="h-1.5 w-1.5 rounded-full bg-amber-400" />Demo workspace</span>
            <Link href="/campaigns/new" className="inline-flex h-9 items-center gap-2 bg-slate-950 px-3.5 text-[11px] font-semibold text-white transition hover:bg-emerald-800"><span className="text-base leading-none">+</span> Create campaign brief</Link>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px]">
            <span className="font-semibold text-slate-800">Workspace status</span>
            <span className="text-slate-500">Google Ads <strong className="ml-1 font-semibold text-amber-700">Not connected</strong></span>
            <span className="text-slate-500">Meta Ads <strong className="ml-1 font-semibold text-amber-700">Not connected</strong></span>
            <span className="text-slate-500">Live sync <strong className="ml-1 font-semibold text-slate-700">Unavailable</strong></span>
          </div>
          <Link href="/accounts" className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900">Configure integrations <span aria-hidden="true">↗</span></Link>
        </section>

        <section aria-label="Campaign performance summary" className="grid grid-cols-2 gap-y-5 border-b border-slate-200 pb-5 sm:grid-cols-4">
          <Metric label="Total ad spend" value={formatCurrency(totalSpend)} note="Illustrative sample data" />
          <Metric label="Impressions" value={formatCompactNumber(totalImpressions)} note="Illustrative sample data" />
          <Metric label="Conversions" value={totalConversions.toLocaleString("en-US")} note="Illustrative sample data" />
          <Metric label="Average CPA" value={formatCurrency(averageCpa)} note="Calculated from sample values" />
        </section>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(260px,.8fr)]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="text-[14px] font-semibold text-slate-900">Performance pulse</h2><p className="mt-1 text-[11px] text-slate-500">Trend visualization for the selected reporting window</p></div>
              <span className="border border-slate-200 px-2.5 py-1.5 text-[10px] font-medium text-slate-500">Last 30 days</span>
            </div>
            <PerformanceChart />
          </div>
          <aside className="border-l border-slate-200 pl-0 xl:pl-6">
            <h2 className="text-[14px] font-semibold text-slate-900">Campaign health</h2>
            <p className="mt-1 text-[11px] text-slate-500">Sample campaign status distribution</p>
            <div className="mt-5 flex h-2 overflow-hidden bg-slate-100">
              {statusCounts.map((item) => <div key={item.label} className={item.label === "Active" ? "bg-emerald-600" : item.label === "Paused" ? "bg-amber-400" : "bg-slate-300"} style={{ width: `${demoCampaigns.length ? (item.count / demoCampaigns.length) * 100 : 0}%` }} />)}
            </div>
            <div className="mt-5 space-y-3">
              {statusCounts.map((item) => <div key={item.label} className="flex items-center justify-between text-[11px]"><span className="text-slate-500">{item.label}</span><span className="font-semibold tabular-nums text-slate-900">{item.count}</span></div>)}
            </div>
            <div className="mt-6 border-t border-slate-200 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-slate-400">Active campaigns</p>
              <p className="mt-1 text-[26px] font-semibold tracking-tight text-slate-950">{activeCampaigns.length}<span className="ml-1 text-[11px] font-normal text-slate-400">of {demoCampaigns.length}</span></p>
              <Link href="/campaigns" className="mt-3 inline-flex text-[11px] font-semibold text-emerald-700 hover:text-emerald-900">Review campaign list ↗</Link>
            </div>
          </aside>
        </section>

        <section className="border-t border-slate-200 pt-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="text-[14px] font-semibold text-slate-900">Campaign portfolio</h2><p className="mt-1 text-[11px] text-slate-500">A compact view of the latest campaign records in this demo workspace.</p></div>
            <Link href="/campaigns" className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900">View all campaigns ↗</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead><tr className="border-y border-slate-200 text-[9px] font-semibold uppercase tracking-[.12em] text-slate-400"><th className="py-3 pr-4">Campaign</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Channel</th><th className="px-3 py-3 text-right">Spend</th><th className="px-3 py-3 text-right">Conversions</th><th className="py-3 pl-3 text-right">CPA</th></tr></thead>
              <tbody>{demoCampaigns.slice(0, 5).map((campaign) => <tr key={campaign.id} className="border-b border-slate-100 text-[11px] transition hover:bg-slate-50/70"><td className="py-3 pr-4"><Link href={`/campaigns/${campaign.id}`} className="font-semibold text-slate-800 hover:text-emerald-700">{campaign.name}</Link></td><td className="px-3 py-3"><Status value={campaign.status} /></td><td className="px-3 py-3 text-slate-500">{campaign.channel}</td><td className="px-3 py-3 text-right font-medium tabular-nums text-slate-700">{formatCurrency(campaign.spend)}</td><td className="px-3 py-3 text-right font-medium tabular-nums text-slate-700">{campaign.conversions.toLocaleString("en-US")}</td><td className="py-3 pl-3 text-right font-medium tabular-nums text-slate-700">{formatCurrency(campaign.spend / Math.max(campaign.conversions, 1))}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-slate-400">All performance figures and chart trends on this page are illustrative. Connect a verified Google Ads or Meta Ads account before using reporting figures for business decisions.</p>
        </section>

        <section className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-3">
          <Link href="/accounts" className="group flex items-center justify-between py-2"><span><span className="block text-[12px] font-semibold text-slate-800">Ad account connections</span><span className="mt-1 block text-[10px] text-slate-500">Authorize Google and Meta accounts</span></span><span className="text-emerald-700 transition group-hover:translate-x-1">↗</span></Link>
          <Link href="/services" className="group flex items-center justify-between py-2"><span><span className="block text-[12px] font-semibold text-slate-800">Client services</span><span className="mt-1 block text-[10px] text-slate-500">Audits, setup and campaign management</span></span><span className="text-emerald-700 transition group-hover:translate-x-1">↗</span></Link>
          <Link href="/operations" className="group flex items-center justify-between py-2"><span><span className="block text-[12px] font-semibold text-slate-800">Operations center</span><span className="mt-1 block text-[10px] text-slate-500">Review backend and workflow readiness</span></span><span className="text-emerald-700 transition group-hover:translate-x-1">↗</span></Link>
        </section>
      </main>
    </AppShell>
  );
}
