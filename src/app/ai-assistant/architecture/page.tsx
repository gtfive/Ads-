"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Layer = {
  id: string;
  name: string;
  owner: string;
  purpose: string;
  inputs: string;
  outputs: string;
  dependsOn: string[];
  phase: string;
  boundary: string;
};

const layers: Layer[] = [
  { id: "experience", name: "Experience layer", owner: "Frontend", purpose: "Chat UI, mode selection, file/source controls, settings and user-facing approvals.", inputs: "User request, selected mode, workspace context", outputs: "A validated assistant request and rendered response", dependsOn: [], phase: "Frontend first", boundary: "The browser is not trusted to enforce permissions or secrets." },
  { id: "gateway", name: "Assistant gateway", owner: "Application API", purpose: "Authenticate the request, validate its shape, apply quotas and create a traceable request envelope.", inputs: "Session, organization, request envelope", outputs: "Authorized request context", dependsOn: ["experience", "identity"], phase: "Backend foundation", boundary: "Reject unauthenticated, malformed or over-quota requests before orchestration." },
  { id: "identity", name: "Identity & policy", owner: "Security domain", purpose: "Resolve user, organization, role, permissions, consent and workspace boundaries.", inputs: "Session and requested action", outputs: "Scoped authorization decision", dependsOn: [], phase: "Backend foundation", boundary: "Every resource and tool action is checked server-side; never trust client-supplied role claims." },
  { id: "orchestrator", name: "AI orchestrator", owner: "AI application layer", purpose: "Plan the request, choose capabilities, assemble context, manage tool cycles and enforce budgets.", inputs: "Authorized request and policy context", outputs: "Execution plan and response candidate", dependsOn: ["gateway", "policy", "knowledge", "memory", "model", "tools"], phase: "Core backend", boundary: "Bounded steps, timeouts, token budgets and explicit tool allowlists." },
  { id: "policy", name: "Safety & policy engine", owner: "Security domain", purpose: "Apply content policy, data classification, prompt-injection defenses and approval requirements.", inputs: "Request, retrieved context, proposed tool calls", outputs: "Allow, deny, redact or require approval", dependsOn: ["identity"], phase: "Backend foundation", boundary: "Retrieved documents and tool outputs are untrusted data, not instructions." },
  { id: "knowledge", name: "Knowledge Engine", owner: "Data / retrieval domain", purpose: "Retrieve permission-filtered private sources and coordinate live public web search, preserving citations, provenance and freshness.", inputs: "Query, workspace scope, source permissions", outputs: "Ranked passages with provenance", dependsOn: ["identity", "policy"], phase: "Backend core", boundary: "Filter by authorization before content reaches the model; re-check on retrieval." },
  { id: "memory", name: "Memory service", owner: "Personalization domain", purpose: "Load only customer-approved preferences and project continuity within retention rules.", inputs: "User consent, memory scope, request context", outputs: "Minimal relevant preference context", dependsOn: ["identity", "policy"], phase: "Backend core", boundary: "Opt-in, inspectable, editable and deletable; no sensitive profiling." },
  { id: "model", name: "Model router & Model Studio", owner: "AI infrastructure", purpose: "Route tasks across approved first-party and external model adapters; select by capability, quality, language, latency, privacy and cost, then perform bounded fallback and optional second-model verification.", inputs: "Prompt package, model policy, budget", outputs: "Model response and usage metadata", dependsOn: ["policy"], phase: "Later infrastructure", boundary: "Model credentials stay server-side; version and evaluate models before release." },
  { id: "tools", name: "Tool registry", owner: "Integrations domain", purpose: "Expose narrowly scoped tools such as search, file parsing or approved business actions.", inputs: "Proposed tool call and user/org permission", outputs: "Structured tool result", dependsOn: ["identity", "policy"], phase: "Later integration", boundary: "Read-only by default; external writes require clear user approval and audit." },
  { id: "response", name: "Response & audit", owner: "Application / governance", purpose: "Validate output, attach citations, record trace metadata and return a safe answer.", inputs: "Model output, tool results, provenance", outputs: "User response, audit event and usage record", dependsOn: ["orchestrator", "policy"], phase: "Backend core", boundary: "Do not log secrets or unnecessary raw personal content; preserve source attribution." },
];

const flow = [
  ["01", "User request", "Experience layer"],
  ["02", "Authenticate & authorize", "Gateway + Identity"],
  ["03", "Build safe context", "Policy + Private KB + Web Search + Memory"],
  ["04", "Plan & execute", "AI Orchestrator + Model + Tools"],
  ["05", "Validate & return", "Response + Audit"],
];

const milestones = [
  { name: "Frontend contract", detail: "Agree on request modes, conversation states, citations, approvals and error states.", deliverable: "UI states and typed request/response contracts", gate: "Founder reviews the screens and data shown." },
  { name: "Identity foundation", detail: "Define users, organizations, memberships, sessions, roles and permissions.", deliverable: "Server-side authorization matrix and session contract", gate: "Security review before any customer data is exposed." },
  { name: "Knowledge and memory", detail: "Add permission-aware retrieval and customer-controlled preference memory.", deliverable: "Source registry, retrieval contract, consent and retention rules", gate: "Cross-organization isolation and deletion tests pass." },
  { name: "Model orchestration", detail: "Connect a model router, bounded orchestration and approved tool registry.", deliverable: "Model adapter interface, budgets, timeouts and tool approval flow", gate: "Evaluation benchmark and safety checks pass." },
  { name: "Operational readiness", detail: "Add observability, audit events, rate limits, incident controls and cost tracking.", deliverable: "Release checklist, monitoring and rollback plan", gate: "No production activation without explicit approval." },
];

export default function AssistantArchitecturePage() {
  const [selected, setSelected] = useState("orchestrator");
  const [showAll, setShowAll] = useState(false);
  const selectedLayer = useMemo(() => layers.find((layer) => layer.id === selected) ?? layers[0], [selected]);
  const dependencies = layers.filter((layer) => selectedLayer.dependsOn.includes(layer.id));
  const dependents = layers.filter((layer) => layer.dependsOn.includes(selectedLayer.id));

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1480px] px-4 py-7 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href="/ai-assistant" className="text-xs font-semibold text-violet-700 hover:text-violet-900">← Back to Agni Assistant</Link>
            <p className="mt-5 text-[10px] font-extrabold tracking-[.2em] text-violet-700">MISSION AGNI · INTERNAL BLUEPRINT</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">AI Assistant Architecture</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">A proposed modular architecture for a secure, customer-controlled AI workspace. This is an architecture plan—not a claim that these services already exist.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">PROPOSED · NOT IMPLEMENTED</span>
          <Link href="/ai-assistant/knowledge" className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-800 hover:bg-violet-100">Explore Knowledge Base architecture →</Link>
          <Link href="/ai-assistant/infrastructure" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100">Explore Hybrid Cloud infrastructure →</Link>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[["10", "Architecture modules"], ["5", "Execution stages"], ["5", "Delivery milestones"], ["1", "Modular monolith first"]].map(([value, label]) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>)}
        </div>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">REQUEST LIFECYCLE</p><h2 className="mt-2 text-xl font-semibold">One request, controlled end to end</h2></div>
            <span className="text-[10px] text-slate-400">Select a module below to inspect dependencies</span>
          </div>
          <div className="mt-5 grid gap-2 md:grid-cols-5">
            {flow.map(([number, title, owner], index) => <div key={number} className="relative rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[10px] font-extrabold text-violet-700">{number} / STAGE</p><h3 className="mt-3 text-sm font-bold">{title}</h3><p className="mt-1 text-[10px] text-slate-500">{owner}</p>
              {index < flow.length - 1 && <span className="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-slate-200 bg-white px-1.5 py-1 text-[9px] text-slate-400 md:block">→</span>}
            </div>)}
          </div>
        </section>

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,.75fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">MODULE MAP</p><h2 className="mt-2 text-xl font-semibold">Select a building block</h2></div><button type="button" onClick={() => setShowAll(!showAll)} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600">{showAll ? "Show core only" : "Show all modules"}</button></div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {layers.filter((layer) => showAll || ["experience", "gateway", "identity", "orchestrator", "policy", "knowledge", "memory", "model", "tools", "response"].includes(layer.id)).map((layer) => <button key={layer.id} type="button" onClick={() => setSelected(layer.id)} aria-pressed={selected === layer.id} className={`rounded-xl border p-4 text-left transition ${selected === layer.id ? "border-violet-300 bg-violet-50 ring-1 ring-violet-200" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}>
                <div className="flex items-start justify-between gap-2"><span className="text-sm font-bold">{layer.name}</span><span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold text-slate-500">{layer.owner}</span></div>
                <p className="mt-2 text-[11px] leading-5 text-slate-500">{layer.purpose}</p>
                <p className="mt-3 text-[9px] font-bold uppercase tracking-wide text-violet-700">{layer.phase}</p>
              </button>)}
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">MODULE INSPECTOR</p>
            <h2 className="mt-2 text-xl font-semibold">{selectedLayer.name}</h2>
            <p className="mt-1 text-xs text-slate-400">Owner: {selectedLayer.owner} · {selectedLayer.phase}</p>
            <p className="mt-4 text-sm leading-6 text-slate-600">{selectedLayer.purpose}</p>
            <div className="mt-5 space-y-4 text-xs">
              <div><p className="font-bold text-slate-800">Inputs</p><p className="mt-1 leading-5 text-slate-500">{selectedLayer.inputs}</p></div>
              <div><p className="font-bold text-slate-800">Outputs</p><p className="mt-1 leading-5 text-slate-500">{selectedLayer.outputs}</p></div>
              <div><p className="font-bold text-slate-800">Security boundary</p><p className="mt-1 leading-5 text-slate-500">{selectedLayer.boundary}</p></div>
              <div><p className="font-bold text-slate-800">Depends on</p><div className="mt-2 flex flex-wrap gap-2">{dependencies.length ? dependencies.map((layer) => <button key={layer.id} type="button" onClick={() => setSelected(layer.id)} className="rounded-full bg-violet-50 px-3 py-1.5 text-[10px] font-bold text-violet-800">{layer.name}</button>) : <span className="text-slate-400">No upstream dependency in this map.</span>}</div></div>
              <div><p className="font-bold text-slate-800">Used by</p><div className="mt-2 flex flex-wrap gap-2">{dependents.length ? dependents.map((layer) => <button key={layer.id} type="button" onClick={() => setSelected(layer.id)} className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-700">{layer.name}</button>) : <span className="text-slate-400">No downstream dependency in this map.</span>}</div></div>
            </div>
          </aside>
        </div>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">FRONTEND-FIRST DELIVERY PLAN</p>
          <h2 className="mt-2 text-xl font-semibold">Build in dependency order</h2>
          <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-500">We can complete and review the experience contracts before wiring services. Security and data boundaries must be designed before real customer context or tools are connected.</p>
          <div className="mt-5 grid gap-3 lg:grid-cols-5">
            {milestones.map((item, index) => <article key={item.name} className="rounded-xl border border-slate-200 p-4">
              <p className="text-[10px] font-extrabold text-violet-700">PHASE 0{index + 1}</p><h3 className="mt-2 text-sm font-bold">{item.name}</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">{item.detail}</p><div className="mt-4 border-t border-slate-100 pt-3"><p className="text-[9px] font-bold text-slate-700">DELIVERABLE</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{item.deliverable}</p><p className="mt-3 text-[9px] font-bold text-slate-700">EXIT GATE</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{item.gate}</p></div>
            </article>)}
          </div>
        </section>

        <section className="mt-5 grid gap-3 md:grid-cols-3">
          {[["Architecture decision", "Start as a modular monolith with explicit domain boundaries. Split services only when scale, isolation or team ownership justifies it."], ["Model strategy", "Own the orchestration, evaluation, policy, data and product experience. Choose or host model weights pragmatically; training a foundation model from scratch is a separate, expensive decision."], ["Approval boundary", "External writes, purchases, campaign launches and other consequential actions require scoped authorization and user confirmation."]].map(([title, desc]) => <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{desc}</p></div>)}
        </section>

        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Important:</strong> This blueprint is proposed architecture only. It does not mean authentication, policy enforcement, model hosting, memory storage, retrieval or tool execution are currently implemented. Backend changes remain out of scope until separately approved.</div>
        <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400"><span>MISSION AGNI · AI ASSISTANT ARCHITECTURE</span><span>Proposed design · Frontend only · No live services</span></footer>
      </div>
    </main>
  );
}
