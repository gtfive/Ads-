"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Track = {
  id: string;
  slug?: string;
  name: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Founder";
  duration: string;
  description: string;
  outcome: string;
  stages: string[];
  lessonCount?: number;
  tone: string;
};

const tracks: Track[] = [
  {
    id: "ai-foundations",
    name: "AI & Automation Foundations",
    category: "Artificial Intelligence",
    level: "Beginner",
    duration: "6 learning stages",
    description: "Understand modern AI, prompt design, automation patterns and responsible product thinking.",
    outcome: "Plan and prototype a useful AI-powered workflow.",
    stages: ["How AI systems work", "Prompt design and evaluation", "Automation fundamentals", "Working with AI tools", "Safety, privacy and limitations", "Build a small automation project"],
    tone: "from-blue-500/20 to-indigo-500/5",
  },
  {
    id: "saas-builder",
    name: "Build a SaaS Product",
    category: "Product Building",
    level: "Intermediate",
    duration: "5 learning stages",
    description: "Move from problem discovery to user flows, frontend prototypes, API contracts and launch readiness.",
    outcome: "Create a reviewable SaaS product prototype and build plan.",
    stages: ["Find a real customer problem", "Define users and product scope", "Map the experience and user flows", "Build a frontend prototype", "Document APIs, risks and launch criteria"],
    tone: "from-sky-500/20 to-cyan-500/5",
  },
  {
    id: "founder-business",
    name: "Business & Communication",
    category: "Business",
    level: "Founder",
    duration: "4 learning stages",
    description: "Practice customer discovery, clear communication, positioning and founder decision-making.",
    outcome: "Explain a business clearly and conduct a structured customer conversation.",
    stages: ["Founder communication", "Customer discovery interviews", "Positioning and value proposition", "Decisions, priorities and execution"],
    tone: "from-emerald-500/20 to-teal-500/5",
  },
  {
    id: "web-development",
    name: "Web Development Essentials",
    category: "Technology",
    level: "Beginner",
    duration: "6 learning stages",
    description: "Learn how websites are structured, how interfaces behave and how frontend code is organized.",
    outcome: "Understand and safely improve a small web application.",
    stages: ["How the web works", "HTML structure", "CSS and responsive layouts", "JavaScript interactions", "React component basics", "Testing and debugging"],
    tone: "from-amber-500/20 to-orange-500/5",
  },
  {
    id: "data-literacy",
    name: "Data & Analytics",
    category: "Technology",
    level: "Intermediate",
    duration: "5 learning stages",
    description: "Build confidence reading metrics, understanding datasets and turning evidence into decisions.",
    outcome: "Create a simple metrics review with clear recommendations.",
    stages: ["Data types and quality", "Spreadsheets and structured data", "Core business metrics", "Charts and interpretation", "Evidence-based decisions"],
    tone: "from-cyan-500/20 to-blue-500/5",
  },
  {
    id: "digital-marketing",
    name: "Digital Marketing Fundamentals",
    category: "Business",
    level: "Beginner",
    duration: "5 learning stages",
    description: "Understand audiences, content, campaign objectives, measurement and responsible growth.",
    outcome: "Draft a measurable starter campaign brief.",
    stages: ["Audience and customer needs", "Content and channel fit", "Campaign objectives", "Budget and measurement basics", "Review and improve a campaign"],
    tone: "from-pink-500/20 to-rose-500/5",
  },
];

const levels = ["All levels", "Beginner", "Intermediate", "Advanced", "Founder"] as const;

export default function LearningPage() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<(typeof levels)[number]>("All levels");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [catalogue, setCatalogue] = useState<Track[]>(tracks);
  const [catalogueMode, setCatalogueMode] = useState<"loading" | "live" | "sample">("loading");

  useEffect(() => {
    let active = true;
    fetch("/api/v1/learning/tracks", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error(payload?.message || "Catalogue API is not available.");
        const data = payload?.data ?? payload;
        const rows = Array.isArray(data) ? data : data?.tracks ?? [];
        const tones = ["from-blue-500/20 to-indigo-500/5", "from-sky-500/20 to-cyan-500/5", "from-emerald-500/20 to-teal-500/5", "from-amber-500/20 to-orange-500/5"];
        const liveTracks: Track[] = rows.map((item: Record<string, unknown>, index: number) => ({
          id: String(item.id ?? item.slug ?? index),
          slug: String(item.slug ?? item.id ?? ""),
          name: String(item.title ?? item.name ?? "Learning path"),
          category: String(item.category ?? "Learning"),
          level: ({ beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", founder: "Founder" }[String(item.level ?? "").toLowerCase()] ?? "Beginner") as Track["level"],
          duration: Number.isFinite(Number(item.estimatedMinutes)) && Number(item.estimatedMinutes) > 0
            ? `${String(item.estimatedMinutes)} min`
            : Number.isFinite(Number(item.lessonCount)) && Number(item.lessonCount) > 0
              ? `${String(item.lessonCount)} lessons`
              : "Self-paced",
          description: String(item.description ?? item.summary ?? ""),
          outcome: String(item.outcome ?? item.summary ?? item.description ?? "Build practical skills through structured learning."),
          stages: [],
          lessonCount: Number.isFinite(Number(item.lessonCount)) ? Number(item.lessonCount) : 0,
          tone: tones[index % tones.length],
        }));
        if (active) {
          setCatalogue(liveTracks);
          setCatalogueMode("live");
        }
      })
      .catch(() => {
        if (active) {
          setCatalogue(tracks);
          setCatalogueMode("sample");
        }
      });
    return () => { active = false; };
  }, []);

  const filteredTracks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return catalogue.filter((track) => {
      const matchesLevel = level === "All levels" || track.level === level;
      const searchable = [track.name, track.category, track.description, track.outcome].join(" ").toLowerCase();
      return matchesLevel && (!normalized || searchable.includes(normalized));
    });
  }, [catalogue, query, level]);

  const selectedTrack = catalogue.find((track) => track.id === selectedId);

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="text-sm font-bold tracking-wide">MISSION AGNI <span className="text-blue-600">/</span> LEARNING</Link>
          <div className="flex items-center gap-3"><Link href="/learning/resources" className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800">Browse resources →</Link><Link href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Global portal</Link></div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[.18em] text-blue-700">LEARNING DISCOVERY</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Turn curiosity into capability.</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-500">Explore practical learning paths, see what each path covers and choose a useful next step.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold tracking-wide text-amber-800">{catalogueMode === "live" ? "LIVE CATALOGUE" : catalogueMode === "loading" ? "LOADING CATALOGUE" : "SAMPLE CONTENT"}</span>
        </div>

        <section className="relative mt-8 min-h-[260px] overflow-hidden rounded-[28px] bg-[#071b34] shadow-[0_24px_60px_rgba(7,27,52,.18)] sm:min-h-[300px]">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=2000&q=90')" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06172f]/95 via-[#06172f]/75 to-[#06172f]/15" />
          <div className="relative flex min-h-[260px] items-center px-6 py-9 text-white sm:min-h-[300px] sm:px-10">
            <div className="max-w-2xl"><p className="text-[10px] font-extrabold tracking-[.2em] text-sky-200">MISSION AGNI · LEARNING DISCOVERY</p><h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Explore Our Learning Paths</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-200">Choose from curated learning paths designed to help you build in-demand skills and achieve your goals.</p>
            </div>
          </div>
          <span className="absolute bottom-5 right-6 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white backdrop-blur">{catalogue.length} learning paths</span>
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-bold tracking-[.16em] text-blue-700">DISCOVER YOUR PATH</p><h2 className="mt-2 text-2xl font-semibold">Learning catalogue</h2></div>
            <span className="text-xs text-slate-400">{filteredTracks.length} of {catalogue.length} paths shown</span>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
            <label className="flex-1">
              <span className="mb-2 block text-[11px] font-bold text-slate-500">SEARCH PATHS</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search AI, business, product building..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-300 focus:bg-white" />
            </label>
            <label className="sm:w-52">
              <span className="mb-2 block text-[11px] font-bold text-slate-500">SKILL LEVEL</span>
              <select value={level} onChange={(event) => setLevel(event.target.value as (typeof levels)[number])} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-300">
                {levels.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => { setQuery(""); setLevel("All levels"); setSelectedId(null); }} className="self-end rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50">Reset filters</button>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {filteredTracks.map((track, index) => (
              <article key={track.id} className={`group overflow-hidden rounded-2xl border bg-white shadow-[0_10px_32px_rgba(15,35,70,.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,35,70,.12)] ${selectedId === track.id ? "border-blue-300 ring-2 ring-blue-100" : "border-slate-200"}`}>
                <div className="relative h-[150px] overflow-hidden bg-slate-100">
                  <div className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105" style={{ backgroundImage: `url("${["https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1000&q=85","https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85"][index % 6]}")` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full border border-white/25 bg-slate-950/45 px-3 py-1 text-[9px] font-bold text-white backdrop-blur">{track.category}</span>
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-blue-700">PATH {String(index + 1).padStart(2, "0")}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{track.level}</span></div>
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[.12em] text-slate-400">{track.category}</p>
                  <h3 className="mt-2 text-xl font-semibold">{track.name}</h3>
                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-slate-500">{track.description}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500"><span>{track.duration}</span><span>Self-paced</span></div>
                  <button type="button" onClick={() => setSelectedId(selectedId === track.id ? null : track.id)} aria-expanded={selectedId === track.id} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-blue-800">{selectedId === track.id ? "Close path details" : "Explore learning path"} <span aria-hidden="true">↗</span></button>
                </div>
              </article>
            ))}
          </div>

          {filteredTracks.length === 0 && <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><h3 className="font-semibold">No matching learning paths</h3><p className="mt-2 text-sm text-slate-500">Try a different keyword or reset the level filter.</p><button type="button" onClick={() => { setQuery(""); setLevel("All levels"); }} className="mt-4 text-xs font-bold text-blue-700">Clear search and filters</button></div>}

          {selectedTrack && <section className="mt-6 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold tracking-[.16em] text-blue-700">{catalogueMode === "live" ? "PUBLISHED LEARNING PATH" : "SAMPLE LEARNING PATH"}</p><h3 className="mt-2 text-2xl font-semibold">{selectedTrack.name}</h3><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{selectedTrack.outcome}</p></div><div className="flex gap-2"><Link href={`/learning/${selectedTrack.slug || selectedTrack.id}`} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white">Open learning path →</Link><button type="button" onClick={() => setSelectedId(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Close</button></div></div>
            {catalogueMode === "live" ? <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm font-semibold text-slate-800">Published content</p><p className="mt-1 text-sm text-slate-600">{selectedTrack.lessonCount ?? 0} published lessons · {selectedTrack.duration}</p><p className="mt-2 text-xs leading-5 text-slate-500">Open this path to view its actual modules, lessons and learning resources. Your enrolment and progress are saved to your account.</p></div> : <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{selectedTrack.stages.map((stage, index) => <div key={stage} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-800">{String(index + 1).padStart(2, "0")}</span><p className="pt-1 text-sm font-medium text-slate-700">{stage}</p></div>)}</div>}
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">{catalogueMode === "live" ? "This path is loaded from the Mission Agni catalogue. Open it to review published modules and lessons." : "This is sample catalogue content for preview only. It is not yet published learning material."}</p>
          </section>}
        </section>

        <section className="mt-12 rounded-2xl border border-blue-100 bg-blue-50/70 p-6 sm:p-8">
          <p className="text-xs font-bold tracking-[.16em] text-blue-700">LEARNING JOURNEY</p>
          <h2 className="mt-2 text-xl font-semibold">A clear route from interest to ability</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-4">{["Discover interests", "Choose a learning path", "Build practical projects", "Show demonstrated skills"].map((item, index) => <div key={item} className="rounded-xl border border-blue-100 bg-white p-4"><span className="text-xs font-bold text-blue-500">0{index + 1}</span><p className="mt-3 text-sm font-semibold">{item}</p></div>)}</div>
        </section>

        <footer className="mt-12 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400"><span>Learning Discovery · Independent product</span><Link href="/" className="font-semibold text-slate-600">Back to Global Portal ↗</Link></footer>
      </div>
    </main>
  );
}
