import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";
import { demoAccounts } from "@/mocks/demo-enterprise";

const platformColors: Record<string, string> = {
  Meta: "bg-sky-50 text-sky-700",
  Google: "bg-emerald-50 text-emerald-700",
  TikTok: "bg-slate-900 text-white",
  LinkedIn: "bg-blue-50 text-blue-700",
};

export default function AccountsPage() {
  return (
    <AppShell active="accounts">
      <main>
        <PageHeader title="Ad platform accounts" description="Review connected advertising accounts and identify accounts that need attention." />
        <BackendNotice title="Platform connection APIs missing" description="Google Ads and Meta Ads OAuth callbacks, secure token storage, account synchronization and reporting endpoints must be configured before live campaign data can appear." />
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" aria-labelledby="platform-setup-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-[10px] font-extrabold tracking-[.16em] text-emerald-700">INTEGRATION SETUP</p><h2 id="platform-setup-title" className="mt-2 text-lg font-bold text-slate-900">Connect Google Ads and Meta Ads</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">Live campaign tables, spend, conversions and ROI stay unavailable until the platform OAuth and sync services are configured.</p></div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">Integrations pending</span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              {name:"Google Ads",steps:["Create or select a Google Cloud project and enable the Google Ads API.","Configure OAuth consent and authorized redirect URI for the application.","Store client ID, client secret and developer token in server-side environment variables.","Implement account authorization, refresh-token storage and scheduled campaign-metrics sync."],metrics:"Campaigns · Cost · Clicks · Conversions · Conversion value"},
              {name:"Meta Ads",steps:["Create a Meta app and add the Marketing API product.","Configure OAuth redirect URI and request the required ads permissions.","Complete the required app review and business verification for production access.","Store app credentials securely and implement account authorization plus insights sync."],metrics:"Campaigns · Amount spent · Impressions · Actions · Purchase value"},
            ].map((platform)=>(
              <article key={platform.name} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold text-slate-900">{platform.name}</h3><span className="rounded-full bg-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-600">Not connected</span></div>
                <ol className="mt-4 space-y-2">{platform.steps.map((step,index)=><li key={step} className="flex gap-2 text-[11px] leading-5 text-slate-600"><span className="font-bold text-emerald-700">{index+1}.</span><span>{step}</span></li>)}</ol>
                <p className="mt-4 border-t border-slate-200 pt-3 text-[10px] leading-5 text-slate-500"><strong className="text-slate-700">Data unlocked:</strong> {platform.metrics}</p>
              </article>
            ))}
          </div>
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-900">Security: never paste API secrets into the browser or commit them to Git. Use server-side environment variables and encrypted token storage. The current repository does not yet include the OAuth callback and sync backend, so these instructions do not imply that a connection is already active.</p>
        </section>

        {demoAccounts.length === 0 ? (
          <div className="mt-5"><p className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">No account data is available without a backend connection.</p></div>
        ) : (
          <section className="mt-5" aria-label="Illustrative advertising account records"><div className="mb-3"><h2 className="text-sm font-bold text-slate-900">Illustrative account records</h2><p className="mt-1 text-[11px] text-slate-500">The records below are demo examples only. They are not evidence of a live OAuth connection or a successful platform sync.</p></div><div className="grid gap-4 md:grid-cols-2">
            {demoAccounts.map((account) => (
              <article key={account.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold ${platformColors[account.platform]}`}>{account.platform.slice(0, 1)}</span>
                    <div><h2 className="text-sm font-bold text-slate-900">{account.platform}</h2><p className="mt-1 text-xs text-slate-500">{account.name}</p></div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    account.status === "Connected" ? "bg-emerald-50 text-emerald-700" :
                    account.status === "Attention" ? "bg-amber-50 text-amber-700" :
                    "bg-slate-100 text-slate-600"
                  }`}>Sample · {account.status}</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-[11px] text-slate-400">Sample sync time: {account.lastSync}</span>
                  <button type="button" disabled className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-400" title="Requires platform OAuth API">{account.status === "Disconnected" ? "Connect" : "Manage"}</button>
                </div>
              </article>
            ))}
          </div></section>
        )}
      </main>
    </AppShell>
  );
}
