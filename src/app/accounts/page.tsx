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
        <BackendNotice title="Platform connection APIs missing" description="Meta, Google, TikTok and LinkedIn OAuth/account synchronization require backend adapter and credential endpoints." />
        {demoAccounts.length === 0 ? (
          <div className="mt-5"><p className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">No account data is available without a backend connection.</p></div>
        ) : (
          <section className="mt-5 grid gap-4 md:grid-cols-2" aria-label="Connected advertising accounts">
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
                  }`}>{account.status}</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-[11px] text-slate-400">Last sync: {account.lastSync}</span>
                  <button type="button" disabled className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-400" title="Requires platform OAuth API">{account.status === "Disconnected" ? "Connect" : "Manage"}</button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </AppShell>
  );
}
