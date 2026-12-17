"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Resource = {
  id: string;
  resourceKey: string;
  resourceType: "free_resource" | "enrollable_course";
  title: string;
  summary: string;
  url: string;
  languageCodes: string[];
  topicTags: string[];
  goalTypes: string[];
  skillTags: string[];
  difficulty: string;
  costModel: string;
  certificateAvailable: boolean | null;
  lastVerifiedAt: string;
  providerName: string;
  providerWebsite: string;
  integrationMode: string;
  integrationStatus: string;
};

const goals = [
  ["all", "All goals"],
  ["employment", "Employment"],
  ["entrepreneurship", "Entrepreneurship"],
  ["freelancing", "Freelancing"],
  ["creator_digital_business", "Creator / digital business"],
  ["investing_trading_education", "Investing education"],
  ["research_innovation", "Research & innovation"],
  ["public_service", "Public service"],
  ["skilled_trade_services", "Skilled trades & services"],
  ["social_impact", "Social impact"],
  ["exploring", "Still exploring"],
];

const costs = [
  ["all", "All costs"],
  ["free", "Free"],
  ["freemium", "Freemium"],
  ["paid", "Paid"],
  ["scholarship", "Scholarship"],
  ["unknown", "Not confirmed"],
];

export default function LearningResourcesPage() {
  const [query, setQuery] = useState("");
  const [resourceType, setResourceType] = useState("all");
  const [language, setLanguage] = useState("all");
  const [goal, setGoal] = useState("all");
  const [cost, setCost] = useState("all");
  const [resources, setResources] = useState<Resource[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (resourceType !== "all") params.set("type", resourceType);
    if (language !== "all") params.set("language", language);
    if (goal !== "all") params.set("goal", goal);
    if (cost !== "all") params.set("cost", cost);

    fetch(`/api/v1/learning/resources?${params.toString()}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error(payload?.error || `Catalogue unavailable (HTTP ${response.status}).`);
        return payload;
      })
      .then((payload) => {
        if (!active) return;
        setResources(Array.isArray(payload?.resources) ? payload.resources : []);
        setTotal(Number(payload?.total) || 0);
        setError("");
      })
      .catch((cause) => {
        if (!active || (cause instanceof Error && cause.name === "AbortError")) return;
        setError(cause instanceof Error ? cause.message : "Unable to load learning resources.");
        setResources([]);
        setTotal(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [query, resourceType, language, goal, cost]);

  function resetFilters() {
    setQuery("");
    setResourceType("all");
    setLanguage("all");
    setGoal("all");
    setCost("all");
  }

  return (
    <main className="min-h-screen bg-[#f3f7fd] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/learning" className="text-sm font-bold tracking-wide">MISSION AGNI <span className="text-blue-600">/</span> LEARNING RESOURCES</Link>
          <Link href="/learning" className="text-xs font-semibold text-slate-500 hover:text-slate-900">← Learning Discovery</Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-[10px] font-extrabold tracking-[.2em] text-blue-700">MISSION AGNI · RESOURCE ENGINE</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">Find your next learning resource.</h1>
            <p className="mt-4 text-sm leading-6 text-slate-500">Explore verified free resources and structured courses. Filter by your goal, language and budget — without assuming every learner wants the same future.</p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold tracking-wide text-emerald-800">VERIFIED CATALOGUE</span>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-[10px] font-extrabold tracking-[.14em] text-slate-500">SEARCH RESOURCES</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by skill, topic, provider or title..." className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10" />
            </label>
            <label className="block">
              <span className="mb-2 block text-[10px] font-extrabold tracking-[.14em] text-slate-500">RESOURCE TYPE</span>
              <select value={resourceType} onChange={(event) => setResourceType(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-400">
                <option value="all">All resources</option>
                <option value="free_resource">Free resources</option>
                <option value="enrollable_course">Enrollable courses</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-[10px] font-extrabold tracking-[.14em] text-slate-500">YOUR GOAL</span>
              <select value={goal} onChange={(event) => setGoal(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-400">
                {goals.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-[10px] font-extrabold tracking-[.14em] text-slate-500">LANGUAGE</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-400">
                <option value="all">All languages</option>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="pt">Portuguese</option>
                <option value="ar">Arabic</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-[10px] font-extrabold tracking-[.14em] text-slate-500">COST</span>
              <select value={cost} onChange={(event) => setCost(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-400">
                {costs.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">{loading ? "Loading verified resources…" : `${resources.length} shown · ${total} matching resources`}{total > 100 ? " · first 100 shown" : ""}</p>
            <button type="button" onClick={resetFilters} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Reset filters</button>
          </div>
        </section>

        {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}

        {loading && resources.length === 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />)}
          </div>
        ) : resources.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-xl text-blue-700">⌕</span>
            <h2 className="mt-4 text-lg font-semibold">No verified resources yet</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">The catalogue shows only resources that have passed source review. We will not fill it with invented links or placeholder courses. Try another filter later, or check back as the verified catalogue grows.</p>
            <button type="button" onClick={resetFilters} className="mt-5 rounded-xl bg-blue-700 px-4 py-3 text-xs font-bold text-white hover:bg-blue-800">Clear filters</button>
          </section>
        ) : (
          <section className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((resource) => {
              const isCourse = resource.resourceType === "enrollable_course";
              const verified = resource.lastVerifiedAt ? new Date(resource.lastVerifiedAt).toLocaleDateString() : "Recently reviewed";
              return (
                <article key={resource.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_10px_32px_rgba(15,35,70,.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,35,70,.10)]">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${isCourse ? "bg-violet-50 text-violet-700" : "bg-emerald-50 text-emerald-700"}`}>{isCourse ? "Enrollable course" : "Free resource"}</span>
                    <span className="text-[10px] font-semibold text-slate-400">{resource.costModel}</span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold leading-6">{resource.title}</h2>
                  <p className="mt-2 text-xs font-semibold text-slate-500">{resource.providerName}</p>
                  <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{resource.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {resource.topicTags.slice(0, 4).map((tag) => <span key={tag} className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">{tag}</span>)}
                  </div>
                  <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
                    <p>Languages: {resource.languageCodes.join(", ")}</p>
                    <p>Level: {resource.difficulty} · Verified: {verified}</p>
                    <p>Certificate: {resource.certificateAvailable === true ? "Provider lists one" : resource.certificateAvailable === false ? "Not listed" : "Not confirmed"}</p>
                  </div>
                  <a href={resource.url} target="_blank" rel="noreferrer" className={`mt-5 inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-xs font-bold text-white ${isCourse ? "bg-violet-700 hover:bg-violet-800" : "bg-blue-700 hover:bg-blue-800"}`}>
                    {isCourse ? "Continue to provider enrollment ↗" : "Open free resource ↗"}
                  </a>
                  <p className="mt-2 text-center text-[10px] leading-4 text-slate-400">{isCourse ? "Enrollment happens on the provider’s official website. Return to Mission Agni afterwards." : "Learning content opens on the original provider website."}</p>
                </article>
              );
            })}
          </section>
        )}

        <section className="mt-9 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:p-6">
          <p className="text-sm font-semibold text-slate-800">How we keep this catalogue trustworthy</p>
          <p className="mt-2 text-xs leading-6 text-slate-600">Only reviewed, current resources are shown. Provider-hosted lessons, live classes and real-time progress will appear inside Mission Agni only when an official, approved integration supports them. We never invent course progress or copy provider content without permission.</p>
        </section>

        <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400"><span>Mission Agni · Resource Engine</span><Link href="/learning" className="font-semibold text-slate-600">Back to Learning Discovery ↗</Link></footer>
      </div>
    </main>
  );
}
