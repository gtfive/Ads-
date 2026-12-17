import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { demoCampaigns, formatCompactNumber, formatCurrency } from "@/lib/demo-campaigns";

const activeCampaigns = demoCampaigns.filter((campaign) => campaign.status === "Active");
const totalSpend = demoCampaigns.reduce((sum, campaign) => sum + campaign.spend, 0);
const totalConversions = demoCampaigns.reduce((sum, campaign) => sum + campaign.conversions, 0);
const totalImpressions = demoCampaigns.reduce((sum, campaign) => sum + campaign.impressions, 0);
const averageCpa = totalConversions ? totalSpend / totalConversions : 0;
const statusSummary = [
  { label: "Active", count: demoCampaigns.filter((campaign) => campaign.status === "Active").length, color: "bg-emerald-500", width: "50%" },
  { label: "Paused", count: demoCampaigns.filter((campaign) => campaign.status === "Paused").length, color: "bg-amber-400", width: "25%" },
  { label: "Draft", count: demoCampaigns.filter((campaign) => campaign.status === "Draft").length, color: "bg-slate-300", width: "25%" },
];

function Trend({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path d="m3 10 4-4 3 3 3-4M9.5 5H13v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </span>
  );
}

function MetricCard({
  label,
  value,
  trend,
  icon,
  iconTone,
}: {
  label: string;
  value: string;
  trend: string;
  icon: React.ReactNode;
  iconTone: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
      <div className="flex items-start justify-between">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconTone}`}>{icon}</span>
      </div>
      <p className="mt-4 text-[28px] font-bold tracking-[-0.04em] text-slate-900">{value}</p>
      <div className="mt-2 flex items-center gap-2">
        <Trend>{trend}</Trend>
        <span className="text-[11px] text-slate-400">illustrative demo trend</span>
      </div>
    </article>
  );
}

function SpendChart() {
  const spendLine = "0,114 42,102 84,108 126,78 168,86 210,70 252,78 294,50 336,63 378,42 420,50 462,26 504,35 546,12";
  const clicksLine = "0,136 42,130 84,134 126,120 168,126 210,112 252,117 294,98 336,106 378,88 420,94 462,76 504,83 546,68";
  return (
    <div className="mt-5">
      <div className="flex items-center gap-5 text-[11px] font-medium text-slate-500">
        <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-emerald-600" />Spend</span>
        <span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-violet-400" />Conversions</span>
      </div>
      <div className="mt-4 overflow-hidden">
        <svg role="img" aria-labelledby="spend-chart-title spend-chart-description" viewBox="0 0 546 180" className="h-[190px] w-full overflow-visible">
          <title id="spend-chart-title">Campaign spend and conversion trend</title>
          <desc id="spend-chart-description">Illustrative trend data across the last 30 days.</desc>
          {[20, 60, 100, 140].map((y) => <line key={y} x1="0" x2="546" y1={y} y2={y} stroke="#edf0f3" strokeDasharray="3 5" />)}
          <polygon points={`0,160 ${spendLine} 546,160`} fill="url(#spend-fill)" />
          <defs>
            <linearGradient id="spend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#13845d" stopOpacity=".16" />
              <stop offset="100%" stopColor="#13845d" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline points={spendLine} fill="none" stroke="#13845d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={clicksLine} fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5 5" />
          <circle cx="546" cy="12" r="4" fill="white" stroke="#13845d" strokeWidth="2" />
        </svg>
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400">
        <span>Nov 14</span><span>Nov 19</span><span>Nov 24</span><span>Nov 29</span><span>Dec 4</span><span>Dec 13</span>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: "Active" | "Paused" | "Draft" }) {
  const classes = {
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    Paused: "bg-amber-50 text-amber-700 ring-amber-600/15",
    Draft: "bg-slate-100 text-slate-600 ring-slate-500/10",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${classes[status]}`}><span className={`h-1.5 w-1.5 rounded-full ${status === "Active" ? "bg-emerald-500" : status === "Paused" ? "bg-amber-400" : "bg-slate-400"}`} />{status}</span>;
}

export default function Home() {
  return (
    <AppShell active="overview">
      <main>
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium text-slate-500">Sunday, December 13, 2026</p>
            <h1 className="mt-1.5 text-[28px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[32px]">Ads Management Hub</h1>
            <p className="mt-1 text-sm text-slate-500">Monitor campaign delivery, spend and conversion performance across your advertising accounts.</p>
          </div>
          <div className="flex items-center gap-2">
            <span aria-label="Reporting period: last 30 days" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-slate-500"><rect x="3" y="4.5" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M6.5 2.5v4M13.5 2.5v4M3 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              Last 30 days
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 text-slate-400"><path d="m6 8 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <Link href="/campaigns/new" className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              New campaign
            </Link>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950"><div><strong>Integrations pending:</strong> Dashboard figures are illustrative sample data. Connect Google Ads and Meta Ads to load live campaign spend, conversions and revenue data for ROI reporting.</div><Link href="/accounts" className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-2 text-[11px] font-bold text-amber-900 hover:bg-amber-100">Configure integrations ↗</Link></div>
        <nav aria-label="Ads management shortcuts" className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Link href="/accounts" className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"><span className="block text-xs font-bold text-slate-800">Ad accounts ↗</span><span className="mt-1 block text-[11px] text-slate-500">Connect and review advertising platforms</span></Link>
          <Link href="/analytics" className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"><span className="block text-xs font-bold text-slate-800">Analytics ↗</span><span className="mt-1 block text-[11px] text-slate-500">Explore campaign performance</span></Link>
          <Link href="/reports" className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"><span className="block text-xs font-bold text-slate-800">Reports ↗</span><span className="mt-1 block text-[11px] text-slate-500">Build reporting and export workflows</span></Link>
          <Link href="/services" className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 transition hover:border-emerald-400 hover:bg-emerald-50 hover:shadow-sm"><span className="block text-xs font-bold text-emerald-900">Client services ↗</span><span className="mt-1 block text-[11px] text-emerald-800/75">Explore audits, campaign setup and monthly management</span></Link>
        </nav>

        <section className="mb-5 flex flex-col gap-4 overflow-hidden rounded-2xl bg-[#0d332a] p-5 text-white shadow-[0_14px_34px_rgba(13,51,42,.12)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="max-w-2xl"><p className="text-[10px] font-extrabold tracking-[.18em] text-emerald-200">CLIENT DELIVERY WORKSPACE</p><h2 className="mt-2 text-lg font-semibold tracking-tight sm:text-xl">From campaign setup to measurable growth.</h2><p className="mt-1.5 text-xs leading-5 text-emerald-50/75">A clear service workflow for account audits, campaign management and client reporting. Live platform data remains unavailable until integrations are connected.</p></div>
          <Link href="/services" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-white px-4 text-xs font-bold text-emerald-950 transition hover:bg-emerald-50">Explore client services <span className="ml-2" aria-hidden="true">↗</span></Link>
        </section>

        <section aria-label="Campaign performance metrics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          <MetricCard label="Total ad spend" value={formatCurrency(totalSpend)} trend="12.8%" iconTone="bg-emerald-50 text-emerald-700" icon={<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5"><path d="M10 2.5v15M14.5 6H8.75a2.75 2.75 0 1 0 0 5.5h2.5a2.75 2.75 0 1 1 0 5.5H5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>} />
          <MetricCard label="Impressions" value={formatCompactNumber(totalImpressions)} trend="8.2%" iconTone="bg-violet-50 text-violet-700" icon={<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5"><path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z" stroke="currentColor" strokeWidth="1.6" /><circle cx="10" cy="10" r="2" stroke="currentColor" strokeWidth="1.6" /></svg>} />
          <MetricCard label="Conversions" value={totalConversions.toLocaleString("en-US")} trend="16.4%" iconTone="bg-sky-50 text-sky-700" icon={<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5"><path d="M3 14.5 7 10l3 2.5L17 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M12.5 5H17v4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>} />
          <MetricCard label="Average cost per conversion" value={formatCurrency(averageCpa)} trend="4.6%" iconTone="bg-orange-50 text-orange-700" icon={<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.6" /><path d="M10 6v4l2.5 1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>} />
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.8fr)]">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-bold text-slate-900">Performance over time</h2>
                <p className="mt-1 text-xs text-slate-500">Spend and conversions across all campaigns</p>
              </div>
              <button type="button" aria-label="More performance options" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4"><circle cx="4" cy="10" r="1.4" /><circle cx="10" cy="10" r="1.4" /><circle cx="16" cy="10" r="1.4" /></svg>
              </button>
            </div>
            <SpendChart />
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-[15px] font-bold text-slate-900">Campaign status</h2>
                <p className="mt-1 text-xs text-slate-500">Your campaigns by status</p>
              </div>
              <Link href="/campaigns" className="text-xs font-semibold text-emerald-700 hover:text-emerald-900">View all</Link>
            </div>
            <div className="mt-7 flex h-36 items-center justify-center">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full" style={{ background: "conic-gradient(#10a36a 0 50%, #f5b942 50% 75%, #cbd5e1 75% 100%)" }} role="img" aria-label="4 active, 2 paused, 2 draft campaigns">
                <div className="flex h-[106px] w-[106px] flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-3xl font-bold tracking-tight text-slate-900">{demoCampaigns.length}</span>
                  <span className="text-[10px] font-medium text-slate-500">campaigns</span>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {statusSummary.map((status) => (
                <div key={status.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600"><i className={`h-2 w-2 rounded-full ${status.color}`} />{status.label}</span>
                    <span className="font-semibold text-slate-800">{status.count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${status.color}`} style={{ width: status.width }} /></div>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Top campaigns</h2>
              <p className="mt-1 text-xs text-slate-500">Performance highlights for the selected period</p>
            </div>
            <Link href="/campaigns" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900">
              All campaigns
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5"><path d="M3 8h10M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                <tr><th className="px-6 py-3">Campaign</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Channel</th><th className="px-4 py-3 text-right">Spend</th><th className="px-4 py-3 text-right">Conversions</th><th className="px-6 py-3 text-right">CPA</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeCampaigns.slice(0, 4).map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5"><Link href={`/campaigns/${campaign.id}`} className="font-semibold text-slate-800 hover:text-emerald-700">{campaign.name}</Link></td>
                    <td className="px-4 py-3.5"><StatusPill status={campaign.status} /></td>
                    <td className="px-4 py-3.5 text-slate-500">{campaign.channel}</td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-700">{formatCurrency(campaign.spend)}</td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-700">{campaign.conversions.toLocaleString("en-US")}</td>
                    <td className="px-6 py-3.5 text-right font-medium text-slate-700">{formatCurrency(campaign.spend / campaign.conversions)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
