import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { demoCampaigns, formatCompactNumber, formatCurrency } from "@/lib/demo-campaigns";

type CampaignDetailPageProps = {
  params: Promise<{ id: string }>;
};

function DetailMetric({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-[11px] text-slate-400">{note}</p>
    </article>
  );
}

async function CampaignDetailContent({ params }: CampaignDetailPageProps) {
  const { id } = await params;
  const campaign = demoCampaigns.find((item) => item.id === id);
  if (!campaign) notFound();

  const cpa = campaign.conversions > 0 ? campaign.spend / campaign.conversions : 0;
  const budgetPercent = campaign.budget > 0 ? Math.min((campaign.spend / campaign.budget) * 100, 100) : 0;
  const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    Paused: "bg-amber-50 text-amber-700 ring-amber-600/15",
    Draft: "bg-slate-100 text-slate-600 ring-slate-500/10",
  };

  return (
    <main>
      <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-slate-500">
        <Link href="/campaigns" className="hover:text-emerald-700">Campaigns</Link>
        <span className="mx-2 text-slate-300">/</span>
        <span aria-current="page" className="text-slate-800">{campaign.name}</span>
      </nav>

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[28px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[32px]">{campaign.name}</h1>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${statusStyles[campaign.status]}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${campaign.status === "Active" ? "bg-emerald-500" : campaign.status === "Paused" ? "bg-amber-400" : "bg-slate-400"}`} />
              {campaign.status}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">{campaign.channel} · {campaign.objective} · Updated {campaign.updated.toLowerCase()}</p>
        </div>
        <span className="inline-flex h-9 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-500" title="Editing is unavailable until campaign persistence is connected">
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" /><path d="M10 9v4m0-6v.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          Demo campaign
        </span>
      </div>

      <section aria-label="Campaign performance metrics" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <DetailMetric label="Amount spent" value={formatCurrency(campaign.spend)} note={`of ${formatCurrency(campaign.budget)} budget`} />
        <DetailMetric label="Impressions" value={formatCompactNumber(campaign.impressions)} note="During selected period" />
        <DetailMetric label="Clicks" value={formatCompactNumber(campaign.clicks)} note="During selected period" />
        <DetailMetric label="Conversions" value={campaign.conversions.toLocaleString("en-US")} note={`Average CPA ${formatCurrency(cpa)}`} />
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.7fr)]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
          <h2 className="text-[15px] font-bold text-slate-900">Campaign performance</h2>
          <p className="mt-1 text-xs text-slate-500">A sample view of spend and engagement over time</p>
          <div className="mt-7 flex h-48 items-end gap-2 border-b border-l border-slate-100 px-3 pb-0 sm:gap-3">
            {[42, 55, 48, 69, 61, 76, 65, 83, 71, 92, 80, 96].map((height, index) => (
              <div key={index} className="group relative flex h-full flex-1 items-end" aria-hidden="true">
                <span className="w-full rounded-t-md bg-emerald-100 transition-colors group-hover:bg-emerald-300" style={{ height: `${height}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>Nov 14</span><span>Nov 21</span><span>Nov 28</span><span>Dec 5</span><span>Dec 13</span></div>
          <p className="mt-4 text-[11px] text-slate-400">Illustrative data only — advertising account integrations are not connected.</p>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
          <h2 className="text-[15px] font-bold text-slate-900">Campaign setup</h2>
          <p className="mt-1 text-xs text-slate-500">Budget and campaign objective</p>
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Budget used</span>
              <span className="font-semibold text-slate-800">{formatCurrency(campaign.spend)} <span className="font-normal text-slate-400">/ {formatCurrency(campaign.budget)}</span></span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${budgetPercent}%` }} /></div>
            <p className="mt-2 text-[11px] text-slate-500">{budgetPercent.toFixed(0)}% of total budget</p>
          </div>
          <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100 text-xs">
            <div className="flex justify-between gap-3 py-3"><dt className="text-slate-500">Channel</dt><dd className="font-semibold text-slate-800">{campaign.channel}</dd></div>
            <div className="flex justify-between gap-3 py-3"><dt className="text-slate-500">Objective</dt><dd className="font-semibold text-slate-800">{campaign.objective}</dd></div>
            <div className="flex justify-between gap-3 py-3"><dt className="text-slate-500">Campaign status</dt><dd className="font-semibold text-slate-800">{campaign.status}</dd></div>
          </dl>
        </article>
      </section>
    </main>
  );
}

export default function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  return (
    <AppShell active="campaigns">
      <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">Loading campaign details…</div>}>
        <CampaignDetailContent params={params} />
      </Suspense>
    </AppShell>
  );
}
