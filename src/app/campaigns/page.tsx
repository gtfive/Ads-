import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { CampaignsTable } from "@/components/campaigns-table";
import { demoCampaigns } from "@/lib/demo-campaigns";

const activeCount = demoCampaigns.filter((campaign) => campaign.status === "Active").length;

export default function CampaignsPage() {
  return (
    <AppShell active="campaigns">
      <main>
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium text-slate-500">Manage your advertising</p>
            <h1 className="mt-1.5 text-[28px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[32px]">Campaigns</h1>
            <p className="mt-1 text-sm text-slate-500">{demoCampaigns.length} campaigns · {activeCount} active</p>
          </div>
          <Link href="/campaigns/new" className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:self-auto">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            New campaign
          </Link>
        </div>
        <CampaignsTable />
      </main>
    </AppShell>
  );
}
