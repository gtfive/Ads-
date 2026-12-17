"use client";

import Link from "next/link";
import { CurriculumEditor } from "@/components/learning-admin/curriculum-editor";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Track = {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  status: "draft" | "published" | "archived" | string;
  updatedAt?: string;
};
type ApiEnvelope<T> = T | { data: T };
const endpoint = "/api/v1/admin/learning/tracks";

function unwrap<T>(value: ApiEnvelope<T>): T {
  return value && typeof value === "object" && "data" in value ? value.data : value as T;
}

export default function LearningAdminPage() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Track | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", slug: "", description: "", level: "Beginner" });

  const loadTracks = useCallback(async () => {
    try {
      const response = await fetch(endpoint, { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || `Could not load tracks (HTTP ${response.status}).`);
      const result = unwrap<Track[] | { tracks: Track[] }>(payload);
      if (!result || typeof result !== "object") throw new Error("The learning catalogue response was empty.");
      setTracks(Array.isArray(result) ? result : result.tracks ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load the learning catalogue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(() => loadTracks()); }, [loadTracks]);

  function startCreate() {
    setEditing(null);
    setSelectedTrackId(null);
    setForm({ title: "", slug: "", description: "", level: "Beginner" });
    setNotice("");
  }

  function startEdit(track: Track) {
    setEditing(track);
    setSelectedTrackId(track.id);
    setForm({ title: track.title, slug: track.slug, description: track.description, level: track.level || "Beginner" });
    setNotice("");
  }

  async function saveTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editing ? `${endpoint}/${encodeURIComponent(editing.id)}` : endpoint, {
        method: editing ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || `Save failed (HTTP ${response.status}).`);
      setNotice(editing ? "Learning path updated." : "Draft learning path created.");
      startCreate();
      await loadTracks();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this learning path.");
    } finally {
      setSaving(false);
    }
  }

  async function runTrackAction(track: Track, action: "publish" | "archive") {
    if (action === "archive" && !window.confirm(`Archive “${track.title}”? Existing learner history should remain preserved.`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(track.id)}/${action}`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || `${action} failed (HTTP ${response.status}).`);
      setNotice(action === "publish" ? "Learning path published." : "Learning path archived.");
      await loadTracks();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : `Unable to ${action} this learning path.`);
    } finally {
      setSaving(false);
    }
  }

  const visibleTracks = tracks.filter((track) => filter === "all" || track.status === filter);
  const counts = {
    all: tracks.length,
    draft: tracks.filter((track) => track.status === "draft").length,
    published: tracks.filter((track) => track.status === "published").length,
    archived: tracks.filter((track) => track.status === "archived").length,
  };

  return (
    <main className="min-h-screen bg-[#f3f7fd] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-4"><Link href="/learning" className="text-xs font-semibold text-blue-700 hover:text-blue-900">← Learning Discovery</Link><Link href="/admin/learning/resources" className="text-xs font-bold text-blue-700 hover:text-blue-900">Resource manager →</Link></div>
            <p className="mt-5 text-[10px] font-extrabold tracking-[.2em] text-blue-700">MISSION AGNI · ADMIN WORKSPACE</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Learning management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Create and maintain learning paths, review draft status, and publish approved catalogue content.</p>
          </div>
          <button type="button" onClick={startCreate} className="rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white hover:bg-slate-700">＋ New learning path</button>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-4">
          {(["all", "draft", "published", "archived"] as const).map((key) => (
            <button key={key} type="button" onClick={() => setFilter(key)} className={`rounded-xl border p-4 text-left transition ${filter === key ? "border-blue-300 bg-blue-50 ring-1 ring-blue-100" : "border-slate-200 bg-white hover:border-slate-300"}`}>
              <span className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">{key === "all" ? "All paths" : key}</span>
              <span className="mt-2 block text-2xl font-semibold tabular-nums">{counts[key]}</span>
            </button>
          ))}
        </div>

        {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
        {notice && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div><h2 className="text-sm font-bold">Learning catalogue</h2><p className="mt-1 text-xs text-slate-500">Live records from the Mission Agni API</p></div>
              <button type="button" onClick={() => { setLoading(true); void loadTracks(); }} disabled={loading} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Refresh</button>
            </div>
            {loading ? <div className="p-8 text-center text-sm text-slate-500">Loading learning paths…</div> :
              visibleTracks.length === 0 ? <div className="p-9 text-center"><p className="text-sm font-semibold">No learning paths in this view</p><p className="mt-2 text-xs text-slate-500">Create a draft or select another status filter.</p></div> :
              <div className="divide-y divide-slate-100">
                {visibleTracks.map((track) => (
                  <article key={track.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{track.title}</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${track.status === "published" ? "bg-emerald-50 text-emerald-700" : track.status === "archived" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-700"}`}>{track.status}</span></div><p className="mt-1 text-xs text-slate-500">/{track.slug} · {track.level}</p><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{track.description}</p></div>
                      <div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => startEdit(track)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50">Edit</button>{track.status === "draft" && <button type="button" disabled={saving} onClick={() => void runTrackAction(track, "publish")} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">Publish</button>}{track.status !== "archived" && <button type="button" disabled={saving} onClick={() => void runTrackAction(track, "archive")} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Archive</button>}</div>
                    </div>
                  </article>
                ))}
              </div>}
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-blue-700">AUTHORING</p><h2 className="mt-1 text-lg font-semibold">{editing ? "Edit learning path" : "Create learning path"}</h2></div><span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500">{editing ? "EDIT" : "DRAFT"}</span></div>
            <form onSubmit={saveTrack} className="mt-5 space-y-4">
              <label className="block"><span className="text-xs font-semibold text-slate-700">Title</span><input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400" placeholder="e.g. AI Product Foundations" /></label>
              <label className="block"><span className="text-xs font-semibold text-slate-700">URL slug</span><input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400" placeholder="ai-product-foundations" /></label>
              <label className="block"><span className="text-xs font-semibold text-slate-700">Description</span><textarea required maxLength={1000} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-blue-400" placeholder="What will a learner be able to do?" /></label>
              <label className="block"><span className="text-xs font-semibold text-slate-700">Level</span><select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Founder</option></select></label>
              <div className="flex gap-2"><button type="submit" disabled={saving} className="flex-1 rounded-xl bg-blue-700 px-4 py-3 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50">{saving ? "Saving…" : editing ? "Save changes" : "Create draft"}</button><button type="button" onClick={startCreate} className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600">Clear</button></div>
            </form>
            <p className="mt-4 text-[11px] leading-5 text-slate-500">Publishing is role-protected by the server. This screen never treats a local preview as a saved record.</p>
          </aside>
        </div>
        {selectedTrackId && <CurriculumEditor trackId={selectedTrackId} />}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-5 text-[11px] text-slate-400"><span>Mission Agni · Learning Discovery</span><span>Founder: Vikas Kumar · Developer: AI powered</span></footer>
      </div>
    </main>
  );
}
