import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default function AnalyticsPage() {
  const demo = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_ENABLE_DEMO_DATA !== "false";
  return (
    <AppShell active="analytics">
      <main>
        <PageHeader title="Analytics" description="Analyze campaign spend and conversion performance across channels." action={<span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">Last 30 days</span>} />
        <BackendNotice title="Analytics API missing" description="This page requires time-series campaign metrics and aggregation endpoints." />
        {demo ? (
          <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Analytics metrics">
            {[
              ["Ad spend", "$37,000"],
              ["Impressions", "1.5M"],
              ["Conversions", "1,766"],
              ["Average CPA", "$21"],
            ].map(([label, value]) => (
              <article key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
              </article>
            ))}
          </section>
        ) : (
          <div className="mt-5"><EmptyState title="No analytics data" description="Connect the campaign metrics API to populate this workspace." /></div>
        )}
      </main>
    </AppShell>
  );
}
