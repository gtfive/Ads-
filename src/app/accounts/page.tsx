import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";
import { demoAccounts } from "@/mocks/demo-enterprise";

const platformColors: Record<string, string> = {
  Meta: "bg-blue-50 text-blue-700 ring-blue-100",
  Google: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  TikTok: "bg-slate-950 text-white ring-slate-800",
  LinkedIn: "bg-sky-50 text-sky-700 ring-sky-100",
};

export default function AccountsPage() {
  const connected = demoAccounts.filter((account) => account.status === "Connected").length;
  const attention = demoAccounts.filter((account) => account.status === "Attention").length;

  return (
    <AppShell active="accounts">
      <main className="space-y-6">
        <PageHeader title="Ad platform accounts" description="A single workspace to monitor the advertising channels connected to your organization." />
        <section className="grid gap-3 sm:grid-cols-3" aria-label="Account summary">
          {[
            ["Total platforms", String(demoAccounts.length), "Available channel records"],
            ["Connected", String(connected), "Ready in this workspace"],
            ["Needs attention", String(attention), "Requires a connection review"],
          ].map(([label, value, detail]) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
              <p className="mt-1 text-[11px] text-slate-400">{detail}</p>
            </article>
          ))}
        </section>
        <BackendNotice title="Live platform connections are not enabled" description="Meta, Google, TikTok and LinkedIn synchronization still require backend OAuth adapters and credential endpoints. This screen is a frontend workspace only." />
        <section aria-label="Advertising channels" className="grid gap-4 lg:grid-cols-2">
          {demoAccounts.map((account) => (
            <article key={account.id} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold ring-1 ${platformColors[account.platform]}`}>{account.platform.slice(0, 1)}</span>
                  <div className="min-w-0"><p className="text-sm font-semibold text-slate-950">{account.platform}</p><p className="mt-1 truncate text-xs text-slate-500">{account.name}</p></div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  account.status === "Connected" ? "bg-emerald-50 text-emerald-700" :
                  account.status === "Attention" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"
                }`}>{account.status}</span>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Last synchronization</p><p className="mt-1 text-xs font-medium text-slate-600">{account.lastSync}</p></div>
                <button type="button" disabled className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-400" title="Requires platform OAuth API">{account.status === "Disconnected" ? "Connect account" : "Manage account"}</button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </AppShell>
  );
}
