"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type HostingMode = "serverless" | "ondemand";
const components = [
  { id: "web", name: "Web experience", location: "Application host", purpose: "Next.js frontend and user-facing workspace. No model weights or provider secrets in the browser.", portability: "Container image + environment configuration." },
  { id: "api", name: "Backend API", location: "Low-cost CPU host", purpose: "Authentication, tenant permissions, request validation, quotas, audit traces and AI gateway. It stays online independently of GPU workers.", portability: "Stateless container; configuration supplied through environment variables." },
  { id: "orchestrator", name: "Mission Agni AI Core", location: "Backend application layer", purpose: "Owns every request, prepares context, decides whether GPU inference is needed, enforces helper-model policy and returns the final answer.", portability: "Provider-neutral internal model interface." },
  { id: "gpu", name: "Primary open-weight LLM", location: "Cloud GPU, on demand", purpose: "Our primary model runs in a versioned container. Start with a small quantized model for evaluation; do not promise production capacity yet.", portability: "Pinned model revision, tokenizer, runtime image and launch configuration." },
  { id: "data", name: "Persistent data", location: "Managed PostgreSQL + object storage", purpose: "Users, organizations, settings, conversations, audit records and model artefacts. GPU worker disks are disposable.", portability: "PostgreSQL backups, object manifests and documented restore procedures." },
  { id: "helpers", name: "External helper adapters", location: "Backend only, optional", purpose: "Disabled by default until approved. They may provide bounded research or verification assistance; they never become the primary answer owner.", portability: "Provider adapter interface and server-side secrets; replace or remove without changing the frontend." },
];

const stages = [
  ["Stage 0 · Local / CI", "Build and test API contracts, Docker images, mock inference and budget enforcement without renting a GPU.", "No GPU spend."],
  ["Stage 1 · On-demand evaluation", "Start a small GPU only for planned model tests, measure load time, tokens/sec, quality and total billed time, then stop it.", "Manual approval before each GPU session."],
  ["Stage 2 · Serverless pilot", "Deploy the same inference container to a scale-to-zero endpoint for occasional controlled requests.", "Hard monthly budget and usage alerts."],
  ["Stage 3 · Hybrid operation", "Use serverless for bursty inference and a temporary on-demand Pod for debugging or batch experiments when justified.", "No always-on GPU at this budget."],
  ["Stage 4 · Own server migration", "Move the same containers, model artefacts, database backup and object data to owned hardware; verify restore and inference before switching traffic.", "Cut over only after parity and rollback checks."],
];

export default function InfrastructureArchitecturePage() {
  const [mode, setMode] = useState<HostingMode>("serverless");
  const [selected, setSelected] = useState("gpu");
  const selectedComponent = useMemo(() => components.find((item) => item.id === selected) ?? components[0], [selected]);

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1380px] px-4 py-7 sm:px-7 lg:px-10">
        <Link href="/ai-assistant/architecture" className="text-xs font-semibold text-violet-700 hover:text-violet-900">← AI Assistant architecture</Link>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.2em] text-violet-700">MISSION AGNI · INFRASTRUCTURE BLUEPRINT</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Portable Hybrid Cloud Architecture</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">A cloud-first, own-server-ready deployment plan. This page documents a proposed design; it does not mean a cloud GPU, backend service or model has been deployed.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">PROPOSED · NOT DEPLOYED</span>
        </div>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[[ "₹1,000", "Maximum monthly GPU budget" ], ["Hybrid", "Serverless + on-demand"], ["Own LLM", "Primary model ownership"], ["Portable", "Cloud → own server"]].map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>
          ))}
        </section>

        <section className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
          <p className="text-[10px] font-extrabold tracking-[.15em] text-emerald-800">NON-NEGOTIABLE RULE</p>
          <h2 className="mt-2 text-xl font-semibold text-emerald-950">Cloud is temporary compute, not the owner of our product.</h2>
          <p className="mt-2 max-w-4xl text-xs leading-6 text-emerald-950">Mission Agni owns the application logic, model-selection policy, prompts, evaluation suite and data contracts. A cloud GPU only executes a versioned inference container. No customer database, durable memory or only-copy model artefact may live on an ephemeral GPU disk.</p>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.15em] text-violet-700">SYSTEM MAP</p><h2 className="mt-2 text-xl font-semibold">Separate the application from GPU compute</h2></div><span className="text-[10px] text-slate-400">Select a component to inspect its portability rule</span></div>
          <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_300px]">
            <div className="space-y-2">
              {components.map((item, index) => (
                <div key={item.id}>
                  <button type="button" onClick={() => setSelected(item.id)} aria-pressed={selected === item.id} className={`w-full rounded-xl border p-4 text-left transition ${selected === item.id ? "border-violet-300 bg-violet-50 ring-1 ring-violet-200" : "border-slate-200 hover:bg-slate-50"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-bold">{item.name}</span><span className="text-[10px] font-semibold text-violet-700">{item.location}</span></div>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500">{item.purpose}</p>
                  </button>
                  {index < components.length - 1 && <div className="py-1 text-center text-xs text-slate-300">↓</div>}
                </div>
              ))}
            </div>
            <aside className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-[10px] font-extrabold tracking-[.15em] text-violet-700">PORTABILITY INSPECTOR</p>
              <h3 className="mt-2 text-base font-semibold">{selectedComponent.name}</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">{selectedComponent.purpose}</p>
              <div className="mt-4 border-t border-slate-200 pt-3"><p className="text-[10px] font-bold text-slate-500">MIGRATION RULE</p><p className="mt-1 text-xs leading-5 text-slate-700">{selectedComponent.portability}</p></div>
            </aside>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-[10px] font-extrabold tracking-[.15em] text-violet-700">₹1,000 GPU SPEND POLICY</p>
          <h2 className="mt-2 text-xl font-semibold">Protect the budget before launching compute</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <article className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold">Serverless inference</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">Preferred for occasional requests because flex workers can scale to zero. The worker is still billed while it starts, loads weights, handles requests and waits through its idle timeout.</p>
              <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">Default path for pilot</span>
            </article>
            <article className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold">On-demand GPU Pod</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">Use only for scheduled debugging, model profiling or controlled experiments. Stop the Pod immediately after the session; never leave it running overnight by default.</p>
              <span className="mt-3 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">Manual approval required</span>
            </article>
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold">Conservative monthly allocation (planning guardrail, not a provider quote)</p>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between gap-3"><span>GPU inference and testing ceiling</span><b>₹700</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-[70%] rounded-full bg-violet-500" /></div>
              <div className="flex justify-between gap-3"><span>Storage, currency movement and fee buffer</span><b>₹200</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-[20%] rounded-full bg-sky-500" /></div>
              <div className="flex justify-between gap-3"><span>Unplanned usage reserve</span><b>₹100</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-[10%] rounded-full bg-amber-500" /></div>
            </div>
            <p className="mt-3 text-[10px] leading-5 text-slate-500">Do not assume ₹1,000 buys continuous hosting. Actual GPU availability, price, exchange rate, taxes, storage and cold-start/model-load time affect the bill. Set provider-side spend controls where available and track usage daily.</p>
          </div>
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4"><p className="text-xs font-bold text-rose-900">Hard safety rule</p><p className="mt-1 text-xs leading-5 text-rose-900">No always-on GPU, no automatic scale-out without a cap, no fine-tuning job without separate approval, and no customer-facing production promise until latency, quality, privacy and cost tests pass.</p></div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.15em] text-violet-700">HYBRID EXECUTION MODES</p><h2 className="mt-2 text-xl font-semibold">Choose how a GPU session is planned</h2></div><div className="flex gap-2"><button type="button" onClick={() => setMode("serverless")} aria-pressed={mode === "serverless"} className={`rounded-lg px-3 py-2 text-xs font-bold ${mode === "serverless" ? "bg-violet-700 text-white" : "border border-slate-200 text-slate-600"}`}>Serverless</button><button type="button" onClick={() => setMode("ondemand")} aria-pressed={mode === "ondemand"} className={`rounded-lg px-3 py-2 text-xs font-bold ${mode === "ondemand" ? "bg-violet-700 text-white" : "border border-slate-200 text-slate-600"}`}>On-demand</button></div></div>
          {mode === "serverless" ? <div className="mt-4 rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-bold">Request-driven path</h3><p className="mt-2 text-xs leading-6 text-slate-600">API validates request → checks user quota and monthly GPU budget → queues inference → serverless worker starts or wakes → our own model generates → API validates and records usage → worker scales to zero after idle timeout. First request can be slower because the model may need to load.</p></div> : <div className="mt-4 rounded-xl bg-slate-50 p-4"><h3 className="text-sm font-bold">Controlled engineering session</h3><p className="mt-2 text-xs leading-6 text-slate-600">Founder approves a session → budget reservation is recorded → GPU Pod starts → pinned container and model revision are tested → metrics and logs are exported → Pod is stopped → spend is reconciled. No unattended long-running session.</p></div>}
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-[10px] font-extrabold tracking-[.15em] text-violet-700">DELIVERY & MIGRATION ROADMAP</p>
          <h2 className="mt-2 text-xl font-semibold">Build once, deploy in different places</h2>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {stages.map(([name, detail, gate]) => <article key={name} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-bold">{name}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{detail}</p><p className="mt-3 border-t border-slate-100 pt-3 text-[10px] font-semibold text-violet-700">{gate}</p></article>)}
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-[10px] font-extrabold tracking-[.15em] text-violet-700">NEXT IMPLEMENTATION STEP</p>
          <h2 className="mt-2 text-xl font-semibold">Build the provider-neutral inference contract first</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-xs leading-6 text-slate-600">
            <li>Define a typed internal interface: generate, health-check, model metadata and usage metrics.</li>
            <li>Create a mock adapter so backend and UI can be tested without GPU charges.</li>
            <li>Create a container contract for the primary open-weight model, with pinned runtime and model revision.</li>
            <li>Add server-side budget reservation, request timeout, concurrency limit and manual kill switch.</li>
            <li>Add a deployment profile for serverless and a separate profile for on-demand GPU.</li>
            <li>Test that the same container can run locally, in cloud GPU and later on the owned server.</li>
          </ol>
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-xs font-bold text-amber-900">Scope boundary</p><p className="mt-1 text-xs leading-5 text-amber-900">This milestone is architecture and interface design only. No backend, database, cloud account, billing, API key, model download or deployment is activated by this blueprint.</p></div>
        </section>
        <p className="mt-6 text-center text-[10px] leading-5 text-slate-400">Mission Agni · Founder approval required before any paid cloud resource or production activation.</p>
      </div>
    </main>
  );
}
