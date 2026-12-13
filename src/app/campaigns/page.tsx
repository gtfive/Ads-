import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { CampaignsTable } from "@/components/campaigns-table";
import { demoCampaigns, formatCurrency } from "@/lib/demo-campaigns";

const activeCount = demoCampaigns.filter((campaign) => campaign.status === "Active").length;
const pausedCount = demoCampaigns.filter((campaign) => campaign.status === "Paused").length;
const totalBudget = demoCampaigns.reduce((sum, campaign) => sum + campaign.budget, 0);
const totalSpend = demoCampaigns.reduce((sum, campaign) => sum + campaign.spend, 0);
const totalConversions = demoCampaigns.reduce((sum, campaign) => sum + campaign.conversions, 0);

const shortcuts = [
  { label: "Ad accounts", description: "Review platform connections", href: "/accounts", icon: "↗" },
  { label: "Analytics", description: "Explore performance trends", href: "/analytics", icon: "⌁" },
  { label: "Reports", description: "Prepare reporting views", href: "/reports", icon: "▤" },
];

export default function CampaignsPage() {
  return (
    <AppShell active="campaigns">
      <main>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium text-slate-500">Mission Agni · Ads Management</p>
            <h1 className="mt-1.5 text-[28px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[32px]">Campaign management</h1>
            <p className="mt-1 text-sm text-slate-500">Plan, organize and review campaigns across your advertising workflows.</p>
          </div>
          <Link href="/campaigns/new" className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:self-auto">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            New campaign
          </Link>
        </div>

        <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900">
          <strong>Demo workspace:</strong> The campaigns and performance values below are sample data for interface review. No ad account is connected and no campaign will be published or charged.
        </div>

        <section aria-label="Campaign summary" className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total campaigns", value: demoCampaigns.length.toString(), note: `${activeCount} active · ${pausedCount} paused` },
            { label: "Total budget", value: formatCurrency(totalBudget), note: "Across demo campaigns" },
            { label: "Spend to date", value: formatCurrency(totalSpend), note: "Sample reporting value" },
            { label: "Conversions", value: totalConversions.toLocaleString("en-US"), note: "Sample reporting value" },
          ].map((metric) => <article key={metric.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"><p className="text-xs font-medium text-slate-500">{metric.label}</p><p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{metric.value}</p><p className="mt-1 text-[11px] text-slate-400">{metric.note}</p></article>)}
        </section>

        <nav aria-label="Related campaign tools" className="mb-5 grid gap-3 sm:grid-cols-3">
          {shortcuts.map((item) => <Link key={item.href} href={item.href} className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"><span><span className="block text-xs font-bold text-slate-800">{item.label}</span><span className="mt-1 block text-[11px] text-slate-500">{item.description}</span></span><span className="text-lg text-emerald-700 transition group-hover:translate-x-0.5">{item.icon}</span></Link>)}
        </nav>

        <CampaignsTable />
      </main>
    </AppShell>
  );
}
