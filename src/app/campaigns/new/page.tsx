import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { CampaignForm } from "@/components/campaign-form";

export default function NewCampaignPage() {
  return (
    <AppShell active="campaigns">
      <main>
        <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-slate-500">
          <Link href="/campaigns" className="hover:text-emerald-700">Campaigns</Link>
          <span className="mx-2 text-slate-300">/</span>
          <span aria-current="page" className="text-slate-800">New campaign</span>
        </nav>
        <div className="mb-7">
          <h1 className="text-[28px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[32px]">Create a campaign</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">Define the goal, budget, and schedule for a new campaign. Review your details before connecting a campaign platform.</p>
        </div>
        <CampaignForm />
      </main>
    </AppShell>
  );
}
