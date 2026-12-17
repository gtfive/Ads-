import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";

const workflows = [
  {
    title: "Client onboarding",
    stage: "Foundation",
    description: "Capture a client request, create its workspace, assign an owner and collect platform-access approvals.",
    dependencies: [
      ["Client and organization API", "Create and update client/workspace records"],
      ["PostgreSQL persistence", "Store onboarding status, contacts and ownership"],
      ["Identity and permissions", "Secure invitations, roles and access approvals"],
      ["Notifications", "Send invitation and onboarding updates"],
    ],
  },
  {
    title: "Campaign setup and delivery",
    stage: "Execution",
    description: "Turn an approved brief into a campaign plan, validate budgets and launch only after human approval.",
    dependencies: [
      ["Campaign API", "Create, validate and update campaign records"],
      ["Google Ads + Meta Ads OAuth", "Authorize client ad accounts and required scopes"],
      ["Platform adapters", "Submit campaign changes and read delivery status"],
      ["Approval workflow + audit log", "Record who approved each material change"],
      ["Background worker", "Run queued delivery tasks and retry safe failures"],
    ],
  },
  {
    title: "Reporting and optimization",
    stage: "Measurement",
    description: "Sync platform metrics, calculate consistent reporting totals and prepare optimization reviews.",
    dependencies: [
      ["Google/Meta reporting APIs", "Fetch spend, impressions, clicks and conversions"],
      ["Scheduled sync jobs", "Refresh account metrics on a defined cadence"],
      ["Metrics storage + aggregation API", "Persist snapshots and calculate report totals"],
      ["Report generator and file storage", "Build, save and deliver client reports"],
    ],
  },
  {
    title: "Alerts, approvals and client updates",
    stage: "Governance",
    description: "Surface budget pacing or delivery issues and route important changes to the right reviewer.",
    dependencies: [
      ["Rules and event processor", "Evaluate thresholds and create actionable events"],
      ["Notification provider", "Deliver email/in-app alerts and status updates"],
      ["Approval API", "Track pending, approved and rejected actions"],
      ["Audit trail", "Keep a traceable record of changes and decisions"],
    ],
  },
];

const setupOrder = [
  { number: "01", title: "Confirm backend foundation", detail: "Verify PostgreSQL connection, server-side environment configuration, migrations and health checks." },
  { number: "02", title: "Build secure platform authorization", detail: "Implement Google and Meta OAuth start/callback routes, state validation, encrypted token storage and disconnect/revoke handling." },
  { number: "03", title: "Connect read-only data sync", detail: "Start with account and campaign reads, then schedule metrics sync with retries, rate-limit handling and sync timestamps." },
  { number: "04", title: "Enable controlled operations", detail: "Add client onboarding, campaign write endpoints, approval gates, background workers and audit events before enabling automation." },
];

export default function OperationsPage() {
  return (
    <AppShell active="operations">
      <main>
        <PageHeader title="Operations Command Center" description="A practical delivery map showing what is ready in the interface and what still needs secure backend services." />
        <BackendNotice
          title="Workflow automation is not active yet"
          description="This page is an operations blueprint, not a running automation engine. Client onboarding, campaign delivery, scheduled reporting, alerts and approvals require the services listed below. No live jobs or platform connections are claimed."
        />

        <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workflow readiness summary">
          {[
            ["Frontend workflow map", "Available", "bg-emerald-50 text-emerald-800"],
            ["Database persistence", "Needs verification", "bg-amber-50 text-amber-800"],
            ["Platform OAuth", "Not connected", "bg-amber-50 text-amber-800"],
            ["Background automation", "Not configured", "bg-amber-50 text-amber-800"],
          ].map(([label, value, tone]) => (
            <article key={label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-medium text-slate-500">{label}</p>
              <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${tone}`}>{value}</p>
            </article>
          ))}
        </section>

        <section className="mt-6" aria-labelledby="workflow-map-title">
          <div className="mb-3">
            <h2 id="workflow-map-title" className="text-base font-bold text-slate-900">Agency workflow dependencies</h2>
            <p className="mt-1 text-xs text-slate-500">Each stage remains manual until its required API, persistence and job runner are implemented and tested.</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {workflows.map((workflow) => (
              <article key={workflow.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-[.14em] text-emerald-700">{workflow.stage}</span>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">Backend required</span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{workflow.title}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-500">{workflow.description}</p>
                <ul className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  {workflow.dependencies.map(([name, detail]) => (
                    <li key={name} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-0.5 text-amber-600">○</span>
                      <span className="min-w-0"><strong className="block text-[11px] text-slate-800">{name}</strong><span className="mt-0.5 block text-[11px] leading-5 text-slate-500">{detail}</span></span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" aria-labelledby="implementation-order-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[10px] font-extrabold tracking-[.15em] text-emerald-700">IMPLEMENTATION ROADMAP</p><h2 id="implementation-order-title" className="mt-2 text-base font-bold text-slate-900">What should be configured next?</h2></div>
            <Link href="/accounts" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100">Platform setup guide ↗</Link>
          </div>
          <ol className="mt-5 grid gap-4 md:grid-cols-2">
            {setupOrder.map((step) => (
              <li key={step.number} className="flex gap-3 rounded-xl bg-slate-50 p-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-white">{step.number}</span>
                <span><strong className="block text-xs text-slate-900">{step.title}</strong><span className="mt-1 block text-[11px] leading-5 text-slate-500">{step.detail}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-900">Safety rule: keep OAuth secrets and refresh tokens on the server, never in browser code or Git. Campaign changes should remain behind explicit approval until permissions, audit logging and rollback behavior are verified.</p>
        </section>
      </main>
    </AppShell>
  );
}
