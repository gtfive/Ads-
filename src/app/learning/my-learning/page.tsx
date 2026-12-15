"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Enrollment = {
  id: string;
  trackId?: string;
  title?: string;
  trackTitle?: string;
  slug?: string;
  status?: string;
  progressPercent?: number;
  completedLessons?: number;
  totalLessons?: number;
  updatedAt?: string;
};

export default function MyLearningPage() {
  const [items, setItems] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/learning/enrollments", { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || (response.status === 401 ? "Sign in to view your learning." : "Unable to load your learning."));
      const data = payload?.data ?? payload;
      if (!data || typeof data !== "object") throw new Error("The learning response was empty.");
      setItems(Array.isArray(data) ? data : data?.enrollments ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your learning.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  const completed = items.filter((item) => item.status === "completed").length;
  const average = items.length ? Math.round(items.reduce((sum, item) => sum + (item.progressPercent ?? 0), 0) / items.length) : 0;

  return (
    <main className="min-h-[70vh] bg-[#f7f8fc] px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><Link href="/learning" className="text-xs font-semibold text-violet-700">← Learning Discovery</Link><p className="mt-5 text-[10px] font-extrabold tracking-[.18em] text-violet-700">LEARNER WORKSPACE</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">My learning</h1><p className="mt-2 text-sm text-slate-500">Continue your enrolled paths and keep track of your progress.</p></div><button type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50">Refresh progress</button></div>
        <div className="mt-7 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Enrolled paths</p><p className="mt-2 text-3xl font-semibold tabular-nums">{items.length}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Completed paths</p><p className="mt-2 text-3xl font-semibold tabular-nums">{completed}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">Average progress</p><p className="mt-2 text-3xl font-semibold tabular-nums">{average}%</p></div></div>
        {error && <div role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p>{error}</p>{error.toLowerCase().includes("sign in") && <Link href="/sign-in" className="mt-2 inline-block font-bold text-violet-700">Sign in →</Link>}</div>}
        {loading ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading your learning…</div> : !error && items.length === 0 ? <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="text-lg font-semibold">Your learning space is ready</h2><p className="mt-2 text-sm text-slate-500">You have not enrolled in a learning path yet.</p><Link href="/learning" className="mt-5 inline-flex rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white">Explore learning paths</Link></div> : <div className="mt-6 grid gap-4 md:grid-cols-2">{items.map((item) => { const title = item.trackTitle || item.title || "Learning path"; const progress = Math.min(100, Math.max(0, item.progressPercent ?? 0)); return <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-xs text-slate-500">{item.completedLessons ?? 0} of {item.totalLessons ?? 0} lessons completed</p></div><span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold text-violet-700">{progress}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-600" style={{ width: progress + "%" }} /></div><Link href={item.slug ? `/learning/${encodeURIComponent(item.slug)}` : "/learning"} className="mt-5 inline-flex text-xs font-bold text-violet-700">Continue learning →</Link></article>; })}</div>}
      </div>
    </main>
  );
}
