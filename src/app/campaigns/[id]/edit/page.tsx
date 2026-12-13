import { AppShell } from "@/components/app-shell";
import { CampaignForm } from "@/components/campaign-form";
import { BackendNotice } from "@/components/ui/backend-notice";

export default async function EditCampaignPage() {
  return (
    <AppShell active="campaigns">
      <main>
        <nav aria-label="Breadcrumb" className="mb-5 text-xs font-medium text-slate-500">
          <span>Campaigns</span><span className="mx-2 text-slate-300">/</span><span>Campaign</span><span className="mx-2 text-slate-300">/</span><span className="text-slate-800">Edit</span>
        </nav>
        <h1 className="text-[28px] font-bold tracking-[-0.04em] text-slate-900 sm:text-[32px]">Edit campaign</h1>
        <p className="mt-1.5 text-sm text-slate-500">Update campaign details for preview. Persistence requires the campaign update API.</p>
        <div className="mt-7"><BackendNotice title="Campaign update API missing" description="Loading and saving persisted campaign values requires GET and PATCH campaign endpoints." /></div>
        <div className="mt-5"><CampaignForm /></div>
      </main>
    </AppShell>
  );
}
