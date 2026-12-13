"use client";

import Link from "next/link";
import { useState } from "react";

const areas = ["Model overview", "Model catalogue", "Training lab", "Evaluation", "Inference"];

export default function ModelStudioPage() {
  const [active, setActive] = useState("Model overview");
  const [selectedFamily, setSelectedFamily] = useState("All model families");

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/ai-assistant" className="text-xs font-semibold text-violet-700 hover:text-violet-900">← Back to Agni Assistant</Link>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-extrabold tracking-[.2em] text-violet-700"><span className="h-2 w-2 rounded-full bg-violet-500" /> MISSION AGNI · INTERNAL AI PLATFORM</div>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Agni Model Studio</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A future control room for Mission Agni&apos;s own language models, evaluation workflows and self-hosted inference.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">FRONTEND CONCEPT · NOT CONNECTED</span>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="px-3 py-3 text-sm font-bold">Model workspace</p>
            <nav className="space-y-1" aria-label="Model Studio sections">
              {areas.map((area) => (
                <button key={area} type="button" onClick={() => setActive(area)} className={`w-full rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${active === area ? "bg-violet-50 text-violet-800" : "text-slate-500 hover:bg-slate-50"}`}>
                  {area}
                </button>
              ))}
            </nav>
            <div className="mt-6 rounded-xl bg-slate-50 p-3">
              <p className="text-[9px] font-extrabold tracking-[.14em] text-slate-400">PLATFORM STATUS</p>
              <p className="mt-2 text-sm font-bold text-slate-700">Design phase</p>
              <p className="mt-1 text-[10px] leading-5 text-slate-500">No model, GPU server or dataset is connected.</p>
            </div>
          </aside>

          <section className="min-w-0 space-y-5">
            {active === "Model overview" && <>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  ["Model endpoints", "0", "Not deployed"],
                  ["Training jobs", "0", "Not configured"],
                  ["Evaluation runs", "0", "No results yet"],
                  ["GPU capacity", "—", "Not connected"],
                ].map(([label, value, note]) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-3 text-2xl font-semibold">{value}</p><p className="mt-1 text-[10px] text-slate-400">{note}</p></div>)}
              </div>
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">OUR MODEL ROADMAP</p>
                  <h2 className="mt-2 text-xl font-semibold">Build capability in stages.</h2>
                  <div className="mt-6 space-y-4">
                    {[
                      ["01", "Select a suitable open-weight base model", "Compare quality, language coverage, licence and hardware requirements."],
                      ["02", "Create our evaluation benchmark", "Test factuality, instruction following, safety, Hindi and Hinglish quality."],
                      ["03", "Adapt with approved data", "Use curated, permissioned examples for fine-tuning only when justified."],
                      ["04", "Run inference on our infrastructure", "Deploy behind Mission Agni APIs with access controls and monitoring."],
                    ].map(([number, title, description]) => <div key={number} className="flex gap-4 border-b border-slate-100 pb-4 last:border-0"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-xs font-bold text-violet-800">{number}</span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{description}</p></div></div>)}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">NON-NEGOTIABLE GUARDRAILS</p>
                  <div className="mt-4 space-y-3">{["No customer data used for training without explicit permission", "Keep personal identifiers out of training datasets", "Evaluate safety and quality before release", "Keep model weights and datasets access-controlled", "Never expose raw model endpoints publicly"].map((rule) => <div key={rule} className="flex gap-2 text-xs leading-5 text-slate-600"><span className="text-emerald-700">✓</span>{rule}</div>)}</div>
                </div>
              </div>
            </>}

            {active === "Model catalogue" && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">MODEL REGISTRY</p>
              <h2 className="mt-2 text-xl font-semibold">Model catalogue</h2>
              <p className="mt-2 text-sm text-slate-500">A future registry for approved model versions. No third-party model provider is connected in this concept.</p>
              <label htmlFor="model-family" className="mt-6 block text-xs font-bold">Filter model family</label>
              <select id="model-family" value={selectedFamily} onChange={(event) => setSelectedFamily(event.target.value)} className="mt-2 w-full max-w-sm rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option>All model families</option><option>Language models</option><option>Embedding models</option><option>Rerankers</option></select>
              <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center"><p className="text-sm font-semibold text-slate-700">No models registered</p><p className="mt-2 text-xs leading-5 text-slate-500">Approved model files, licences, versions and evaluation reports will appear here after the model strategy is reviewed.</p></div>
            </div>}

            {active === "Training lab" && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">CONTROLLED MODEL ADAPTATION</p>
              <h2 className="mt-2 text-xl font-semibold">Training lab</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Plan dataset curation, fine-tuning experiments and model versioning. Training is not enabled in this frontend preview.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">{[["Dataset review","Permission, quality and PII checks"],["Experiment setup","Base model, method and parameters"],["Model versioning","Reproducible runs and rollback"]].map(([title, desc]) => <div key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{desc}</p></div>)}</div>
              <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">Training data must be lawfully obtained, purpose-limited and reviewed. Customer conversations are not automatically training material.</div>
            </div>}

            {active === "Evaluation" && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">QUALITY & SAFETY BENCHMARKS</p>
              <h2 className="mt-2 text-xl font-semibold">Evaluation centre</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Compare candidate models on the same test sets before approving a release.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">{[["Hindi & Hinglish","Language quality and instruction following"],["Factuality","Evidence, uncertainty and hallucination checks"],["Privacy","Data leakage and memorisation tests"],["Safety","Prompt injection and harmful output resistance"],["Custom behaviour","Customer instructions and consistency"],["Reliability","Latency, availability and cost per response"]].map(([title, desc]) => <div key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{desc}</p></div>)}</div>
              <p className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-500">No evaluation scores are shown because no model has been tested.</p>
            </div>}

            {active === "Inference" && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">SELF-HOSTED MODEL SERVING</p>
              <h2 className="mt-2 text-xl font-semibold">Inference control</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A future deployment workspace for private model endpoints, GPU capacity, scaling policies and usage monitoring.</p>
              <div className="mt-6 space-y-3">{[["Private endpoints","Only approved Mission Agni services can call model APIs."],["Compute profiles","Choose CPU/GPU resources based on model size and traffic."],["Traffic controls","Apply authentication, quotas, rate limits and usage budgets."],["Deployment health","Monitor latency, errors, throughput and resource saturation."]].map(([title, desc]) => <div key={title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{desc}</p></div>)}</div>
            </div>}
          </section>
        </div>
        <footer className="mt-8 border-t border-slate-200 py-5 text-[10px] text-slate-400">MISSION AGNI · AGNI MODEL STUDIO · CONCEPT ONLY · NO AI MODEL OR GPU INFRASTRUCTURE CONNECTED</footer>
      </div>
    </main>
  );
}
