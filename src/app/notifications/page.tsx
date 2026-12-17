import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";
import { demoActivities, isDemoDataEnabled } from "@/mocks/demo-enterprise";

export default function NotificationsPage() {
  return (
    <AppShell active="notifications">
      <main className="space-y-6">
        <PageHeader title="Activity & notifications" description="Keep track of workspace events, account changes and important platform updates." />
        <BackendNotice title="Live notifications are not connected" description="A secure activity-feed API is required for real-time notifications and persistent audit history. Current entries are illustrative demo data." />
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            ["Activity events", String(demoActivities.length), "Visible in this preview"],
            ["Feed status", "Preview", "Not connected to live events"],
            ["History", "Local view", "No server-side audit records"],
          ].map(([label, value, detail]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs text-slate-500">{label}</p><p className="mt-3 text-xl font-semibold text-slate-950">{value}</p><p className="mt-1 text-[10px] text-slate-400">{detail}</p></article>)}
        </section>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">WORKSPACE FEED</p><h2 className="mt-1 text-base font-semibold text-slate-950">{isDemoDataEnabled ? "Sample activity" : "Recent activity"}</h2></div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500">Demo / preview</span>
          </div>
          {demoActivities.length === 0 ? <p className="px-6 py-14 text-center text-sm text-slate-500">No activity is available yet.</p> : (
            <div className="divide-y divide-slate-100">
              {demoActivities.map((activity, index) => (
                <article key={activity.id} className="flex gap-4 px-5 py-5 transition hover:bg-slate-50/70 sm:px-6">
                  <div className="flex w-9 shrink-0 justify-center"><span className={`mt-1 flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${index % 3 === 0 ? "bg-indigo-50 text-indigo-700" : index % 3 === 1 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{index + 1}</span></div>
                  <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold text-slate-800">{activity.title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{activity.description}</p></div>
                  <time className="shrink-0 pt-1 text-[10px] font-medium text-slate-400">{activity.time}</time>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
}
