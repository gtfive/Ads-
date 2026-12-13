import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";
import { demoActivities, isDemoDataEnabled } from "@/mocks/demo-enterprise";

export default function NotificationsPage() {
  return (
    <AppShell active="notifications">
      <main>
        <PageHeader title="Notifications and activity" description="Review workspace activity and important account events." />
        <BackendNotice title="Activity API missing" description="Notifications and audit history require authenticated activity-feed endpoints." />
        {demoActivities.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-500">No activity data is available without a backend connection.</p>
        ) : (
          <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <div className="border-b border-slate-100 px-5 py-4"><h2 className="text-sm font-bold text-slate-900">{isDemoDataEnabled ? "Demo activity" : "Activity"}</h2></div>
            <div className="divide-y divide-slate-100">
              {demoActivities.map((activity) => (
                <article key={activity.id} className="flex gap-3 px-5 py-4">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                  <div className="min-w-0 flex-1"><h3 className="text-xs font-bold text-slate-800">{activity.title}</h3><p className="mt-1 text-[11px] text-slate-500">{activity.description}</p></div>
                  <time className="whitespace-nowrap text-[10px] text-slate-400">{activity.time}</time>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </AppShell>
  );
}
