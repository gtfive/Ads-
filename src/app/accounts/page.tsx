import Link from "next/link";
import { AppShell } from "@/components/app-shell";

const sources = [
  ["Google Ads", "Search, Shopping, Display and YouTube", "Planned connector"],
  ["Meta Ads", "Facebook and Instagram", "Planned connector"],
  ["TikTok Ads", "Video campaigns and audience reporting", "Planned connector"],
  ["LinkedIn Ads", "B2B and lead-generation reporting", "Planned connector"],
  ["Reddit Ads", "Community and interest-based advertising", "Planned connector"],
];

export default function AccountsPage() {
  return (
    <AppShell active="accounts">
      <main className="space-y-6">
        <header>
          <span className="text-[10px] font-bold uppercase tracking-[.16em] text-violet-700">Data infrastructure</span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Advertising data sources</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Connect read-only advertising accounts to bring reporting data into one analytics workspace. Mission Sky will analyze performance; it will not create, edit, pause or launch campaigns.</p>
        </header>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>No platform connections are active.</strong> OAuth authorization, encrypted token storage, sync jobs and account-level permission checks must be implemented before connecting a real account.</div>
        <section className="grid gap-3 md:grid-cols-2">
          {sources.map(([name, detail, status]) => <article key={name} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"><div><h2 className="text-sm font-bold text-slate-900">{name}</h2><p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p><span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500">{status}</span></div><span className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-400">Not connected</span></article>)}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Connection security requirements</h2>
          <ul className="mt-3 grid gap-2 text-xs leading-5 text-slate-600 sm:grid-cols-2">
            <li>• Read-only scopes wherever platforms support them</li>
            <li>• Encrypted tokens stored server-side only</li>
            <li>• Tenant isolation and explicit account ownership</li>
            <li>• Revocation, rotation and audit trail</li>
            <li>• Scheduled sync with retry and rate-limit handling</li>
            <li>• Clear sync freshness and data provenance</li>
          </ul>
        </section>
        <Link href="/analytics" className="inline-flex text-xs font-bold text-violet-700">← Back to analytics overview</Link>
      </main>
    </AppShell>
  );
}
