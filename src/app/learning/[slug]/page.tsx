"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

type Lesson = { id: string; title: string; description?: string; durationMinutes?: number; status?: string; resources?: { title: string; url: string }[] };
type Module = { id: string; title: string; description?: string; lessons: Lesson[] };
type Track = { id: string; slug: string; title: string; description: string; summary?: string; level?: string; modules: Module[] };
type Payload = { track?: Track } | Track;

function LearningTrackContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/v1/learning/tracks/${encodeURIComponent(slug)}`, { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || "This learning path could not be loaded.");
      const raw = payload?.data ?? payload;
      if (!raw || typeof raw !== "object") throw new Error("The learning path response was empty.");
      const data = raw as Payload;
      const candidate = "track" in data ? data.track : data;
      if (!candidate || typeof candidate !== "object") throw new Error("The learning path was not found.");
      const rawTrack = candidate as Track;
      const normalizedTrack: Track = {
        ...rawTrack,
        description: rawTrack.description ?? rawTrack.summary ?? "",
        modules: Array.isArray(rawTrack.modules) ? rawTrack.modules.map((module) => ({
          ...module,
          description: module.description ?? (module as Module & { summary?: string }).summary ?? "",
          lessons: Array.isArray(module.lessons) ? module.lessons.map((lesson) => ({
            ...lesson,
            description: lesson.description ?? (lesson as Lesson & { summary?: string }).summary ?? "",
          })) : [],
        })) : [],
      };
      setTrack(normalizedTrack);
      const enrollmentResponse = await fetch("/api/v1/learning/enrollments", { credentials: "same-origin", cache: "no-store" });
      if (enrollmentResponse.ok) {
        const enrollmentPayload = await enrollmentResponse.json().catch(() => null);
        const enrollments = enrollmentPayload?.enrollments ?? enrollmentPayload?.data?.enrollments ?? [];
        const existing = Array.isArray(enrollments) ? enrollments.find((item: { trackId?: string }) => item.trackId === normalizedTrack.id) : null;
        setEnrollmentId(existing?.id ?? null);
      } else if (enrollmentResponse.status === 401) {
        setEnrollmentId(null);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load this learning path.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function enroll() {
    if (!track) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/v1/learning/enrollments", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId: track.id }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) throw new Error("Sign in before enrolling in this learning path.");
        throw new Error(payload?.message || "Enrollment could not be completed.");
      }
      const data = await response.clone().json().catch(() => null);
      if (data?.enrollment?.id) setEnrollmentId(data.enrollment.id);
      setNotice("You are enrolled. Your learning space is ready.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to enroll right now.");
    } finally {
      setBusy(false);
    }
  }

  async function updateProgress(lessonId: string, status: "in_progress" | "completed") {
    if (!enrollmentId) {
      setError("Enroll in this learning path and sign in before saving lesson progress.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/v1/learning/enrollments/${encodeURIComponent(enrollmentId)}/lessons/${encodeURIComponent(lessonId)}/progress`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401) throw new Error("Sign in to save lesson progress.");
        throw new Error(payload?.message || "Progress could not be saved.");
      }
      setNotice("Lesson progress saved.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save progress.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[70vh] bg-[#f3f7fd] px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/learning" className="text-xs font-semibold text-blue-700">← All learning paths</Link>
        {loading ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading learning path…</div> : error && !track ? <div role="alert" className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">{error}</div> : track && <>
          <div className="mt-7 rounded-2xl bg-[#101629] p-7 text-white sm:p-10"><p className="text-[10px] font-bold tracking-[.18em] text-blue-200">LEARNING DISCOVERY · {track.level || "SELF-PACED"}</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{track.title}</h1><p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">{track.description}</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" disabled={busy || Boolean(enrollmentId)} onClick={() => void enroll()} className="rounded-xl bg-blue-500 px-5 py-3 text-xs font-bold text-white hover:bg-blue-400 disabled:opacity-50">{busy ? "Please wait…" : enrollmentId ? "You are enrolled" : "Enroll in this path"}</button><Link href="/learning/my-learning" className="rounded-xl border border-white/20 px-5 py-3 text-xs font-bold text-white hover:bg-white/10">My learning</Link></div></div>
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
          <section className="mt-8"><h2 className="text-xl font-semibold">Curriculum</h2><p className="mt-1 text-sm text-slate-500">Work through each module and save your progress as you go.</p><div className="mt-4 space-y-4">{(track.modules || []).map((module, index) => <article key={module.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-bold tracking-[.14em] text-blue-700">MODULE {String(index + 1).padStart(2, "0")}</p><h3 className="mt-2 text-lg font-semibold">{module.title}</h3>{module.description && <p className="mt-1 text-sm text-slate-500">{module.description}</p>}<div className="mt-4 divide-y divide-slate-100">{(module.lessons || []).map((lesson) => <div key={lesson.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="text-sm font-semibold">{lesson.title}</p>{lesson.description && <p className="mt-1 text-xs text-slate-500">{lesson.description}</p>}{lesson.durationMinutes && <p className="mt-1 text-[10px] text-slate-400">{lesson.durationMinutes} min</p>}{(lesson.resources || []).filter((r) => /^https?:\/\//i.test(r.url)).map((resource) => <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer" className="mt-2 mr-3 inline-block text-xs font-semibold text-blue-700 underline">{resource.title}</a>)}</div><div className="flex gap-2"><button type="button" disabled={busy || !enrollmentId} onClick={() => void updateProgress(lesson.id, "in_progress")} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold hover:bg-slate-50 disabled:opacity-50">Start</button><button type="button" disabled={busy || !enrollmentId} onClick={() => void updateProgress(lesson.id, "completed")} className="rounded-lg bg-emerald-700 px-3 py-2 text-[10px] font-bold text-white hover:bg-emerald-800 disabled:opacity-50">Complete</button></div></div>)}</div></article>)}</div></section>
        </>}
      </div>
    </main>
  );
}


export default function LearningTrackPage() {
  return <Suspense fallback={<main className="min-h-[70vh] p-12 text-center text-sm text-slate-500">Loading learning path…</main>}><LearningTrackContent /></Suspense>;
}
