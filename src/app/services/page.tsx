import Link from "next/link";
import { AppShell } from "@/components/app-shell";

const services = [
  {
    number: "01",
    title: "Ads account audit",
    description: "A structured review of account setup, campaign structure, tracking signals, spend allocation and obvious delivery risks.",
    deliverables: ["Account and campaign review", "Tracking and conversion checklist", "Prioritized action plan"],
    tag: "Best starting point",
  },
  {
    number: "02",
    title: "Campaign setup & launch",
    description: "Turn a business goal into a clear campaign structure, audience plan, budget allocation and launch checklist.",
    deliverables: ["Campaign architecture", "Audience and keyword plan", "Pre-launch quality checks"],
    tag: "Project-based",
  },
  {
    number: "03",
    title: "Monthly ads management",
    description: "Ongoing campaign monitoring and human-reviewed optimization across approved Google Ads and Meta Ads accounts.",
    deliverables: ["Delivery and budget monitoring", "Optimization log", "Scheduled performance review"],
    tag: "Monthly engagement",
  },
  {
    number: "04",
    title: "Analytics & reporting",
    description: "Translate campaign activity into a readable view of spend, traffic, conversions and the next actions to consider.",
    deliverables: ["Performance summary", "Channel and campaign breakdown", "Client-ready review report"],
    tag: "Decision support",
  },
  {
    number: "05",
    title: "Tracking readiness",
    description: "Review the measurement setup so the team knows which conversion events are available and where gaps remain.",
    deliverables: ["Measurement checklist", "Event and conversion review", "Known limitations register"],
    tag: "Foundation",
  },
  {
    number: "06",
    title: "Creative testing coordination",
    description: "Organize creative variants and testing notes so approved experiments have a clear hypothesis and review point.",
    deliverables: ["Creative test brief", "Variant tracking sheet", "Learning summary"],
    tag: "Optimization support",
  },
];

const process = [
  ["Discover", "Understand the business goal, audience, existing account and budget boundaries."],
  ["Audit", "Review access, tracking, campaign structure and the quality of available data."],
  ["Plan", "Agree scope, deliverables, responsibilities, approvals and reporting cadence."],
  ["Deliver", "Execute approved work, record changes and share a clear performance review."],
];

export default function ServicesPage() {
  return (
    <AppShell active="overview">
      <main>
        <section className="relative isolate overflow-hidden rounded-[28px] bg-[#092d25] px-6 py-8 text-white shadow-[0_24px_60px_rgba(7,45,37,.16)] sm:px-9 sm:py-10 lg:px-12">
          <div aria-hidden="true" className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-white/10 bg-emerald-300/10 blur-[1px]" />
          <div aria-hidden="true" className="absolute bottom-[-130px] right-[22%] h-72 w-72 rounded-full border border-emerald-200/10" />
          <div className="relative max-w-3xl">
            <p className="text-[10px] font-extrabold tracking-[.22em] text-emerald-200">MISSION AGNI · PERFORMANCE MARKETING</p>
            <h1 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight tracking-[-.045em] sm:text-4xl lg:text-[44px]">Clear campaigns.<br />Accountable performance.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/75">Practical Google Ads and Meta Ads support, from account review and campaign setup to ongoing management and reporting. Every engagement starts with the business goal and a clearly agreed scope.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/operations" className="inline-flex min-h-11 items-center rounded-xl bg-white px-5 text-xs font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-50">Review delivery workflow <span className="ml-2" aria-hidden="true">↗</span></Link>
              <Link href="/accounts" className="inline-flex min-h-11 items-center rounded-xl border border-white/20 bg-white/5 px-5 text-xs font-semibold text-white transition hover:bg-white/10">Platform setup requirements</Link>
            </div>
          </div>
          <div className="relative mt-9 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
            <div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-200/70">Platforms</p><p className="mt-1 text-sm font-semibold">Google Ads · Meta Ads</p></div>
            <div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-200/70">Delivery style</p><p className="mt-1 text-sm font-semibold">Human-reviewed execution</p></div>
            <div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-200/70">Reporting</p><p className="mt-1 text-sm font-semibold">Transparent metrics & actions</p></div>
          </div>
        </section>

        <section className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[10px] font-extrabold tracking-[.18em] text-emerald-700">SERVICE MENU</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">What we can deliver</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Choose a focused starting point. Scope, timelines and fees are agreed after the account and business requirements are understood.</p></div>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-500">Custom scope · No invented package prices</span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article key={service.number} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,.025)] transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-[0_14px_32px_rgba(15,23,42,.07)]">
                <div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[11px] font-extrabold text-emerald-800">{service.number}</span><span className="rounded-full bg-slate-50 px-2.5 py-1 text-[9px] font-bold text-slate-500">{service.tag}</span></div>
                <h3 className="mt-5 text-base font-bold tracking-tight text-slate-900">{service.title}</h3>
                <p className="mt-2 min-h-[68px] text-xs leading-6 text-slate-500">{service.description}</p>
                <div className="mt-4 border-t border-slate-100 pt-4"><p className="text-[9px] font-extrabold uppercase tracking-[.14em] text-slate-400">Typical deliverables</p><ul className="mt-3 space-y-2">{service.deliverables.map((item) => <li key={item} className="flex items-start gap-2 text-[11px] text-slate-600"><span className="mt-0.5 text-emerald-600" aria-hidden="true">✓</span>{item}</li>)}</ul></div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(280px,.75fr)]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
            <p className="text-[10px] font-extrabold tracking-[.18em] text-emerald-700">ENGAGEMENT PROCESS</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">A simple, visible delivery path</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {process.map(([title, description], index) => <div key={title} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[11px] font-extrabold text-slate-700">0{index + 1}</span><div><h3 className="text-sm font-bold text-slate-900">{title}</h3><p className="mt-1.5 text-xs leading-5 text-slate-500">{description}</p></div></div>)}
            </div>
          </div>
          <aside className="rounded-2xl border border-emerald-900/10 bg-[#eff8f3] p-6">
            <p className="text-[10px] font-extrabold tracking-[.16em] text-emerald-800">COMMERCIAL CLARITY</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">No hidden media spend.</h2>
            <p className="mt-3 text-xs leading-6 text-slate-600">The client owns and pays for its Google or Meta advertising account directly. Mission Agni&apos;s service fee, deliverables, approval limits and reporting schedule are agreed separately before work begins.</p>
            <div className="mt-5 border-t border-emerald-900/10 pt-4"><p className="text-xs font-bold text-slate-800">Important</p><p className="mt-1 text-[11px] leading-5 text-slate-600">Advertising outcomes depend on the offer, audience, budget, tracking and market conditions. No leads, sales or ROAS are guaranteed.</p></div>
          </aside>
        </section>

        <section className="mt-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div><h2 className="text-base font-bold text-slate-900">Ready to scope a first engagement?</h2><p className="mt-1 text-xs leading-5 text-slate-500">Review the operational requirements before onboarding a client or connecting an advertising account.</p></div>
          <Link href="/operations" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-emerald-800 px-4 text-xs font-bold text-white transition hover:bg-emerald-900">Open Operations <span className="ml-2" aria-hidden="true">↗</span></Link>
        </section>
        <p className="mt-5 text-[10px] leading-5 text-slate-400">Service catalogue preview. Client enquiry storage, contracts, billing and live platform execution require the backend and integrations described in the architecture blueprint.</p>
      </main>
    </AppShell>
  );
}
