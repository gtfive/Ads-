import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";

const workflows = [
  { title: "Client onboarding", description: "Create client workspaces, collect access approvals and assign account ownership.", requires: ["Client and organization APIs", "Secure invitation and role management", "Onboarding workflow state storage"] },
  { title: "Campaign delivery", description: "Coordinate briefs, campaign setup, approvals, launch checks and delivery milestones.", requires: ["Campaign write and approval APIs", "Google Ads and Meta Ads adapters", "Background jobs and delivery audit logs"] },
  { title: "Reporting and optimization", description: "Schedule performance reports and route optimization recommendations for review.", requires: ["Platform metrics sync", "Reporting and aggregation endpoints", "Scheduled jobs and report storage"] },
  { title: "Alerts and approvals", description: "Notify teams about budget pacing, campaign issues and pending client approvals.", requires: ["Notification service", "Rules and event processing", "Approval and audit endpoints"] },
];

export default function OperationsPage() {
  return (
    <AppShell active="operations">
      <main>
        <PageHeader title="Operations Command Center" description="Review the agency workflows and the backend services required to automate each stage." />
        <BackendNotice title="Operations automations require backend connectivity" description="The current Operations space is a frontend workflow map. No client onboarding, campaign delivery, reporting schedule or approval automation is running until the corresponding APIs, integrations, database persistence and background jobs are connected." />
        <section className="mt-5 grid gap-4 lg:grid-cols-2" aria-label="Operations workflow dependencies">
          {workflows.map((workflow) => (
            <article key={workflow.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-bold text-slate-900">{workflow.title}</h2><span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">Backend required</span></div>
              <p className="mt-2 text-xs leading-5 text-slate-500">{workflow.description}</p>
              <div className="mt-4 border-t border-slate-100 pt-3"><p className="text-[10px] font-extrabold tracking-[.12em] text-slate-500">WHAT MUST BE CONFIGURED</p><ul className="mt-2 space-y-2">{workflow.requires.map((item) => <li key={item} className="flex items-start gap-2 text-xs text-slate-600"><span className="mt-0.5 text-amber-600">○</span>{item}</li>)}</ul></div>
            </article>
          ))}
        </section>
        <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[11px] leading-5 text-slate-600">Next step: implement and verify the required backend services in a separate reviewed milestone. This UI change does not modify existing database tables or API contracts.</p>
      </main>
    </AppShell>
  );
}
