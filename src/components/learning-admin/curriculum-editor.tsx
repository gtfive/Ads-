"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Lesson = { id: string; title: string; description?: string; contentType?: string; contentUrl?: string; durationMinutes?: number };
type Module = { id: string; title: string; description?: string; lessons: Lesson[] };
type CurriculumPayload = { track?: { modules?: Module[] }; modules?: Module[] };

export function CurriculumEditor({ trackId }: { trackId: string }) {
  const [modules, setModules] = useState<Module[]>([]);
  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleDescription, setModuleDescription] = useState("");
  const [lessonForms, setLessonForms] = useState<Record<string, { title: string; description: string; contentUrl: string }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/v1/admin/learning/tracks/${encodeURIComponent(trackId)}`, { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || `Could not load curriculum (HTTP ${response.status}).`);
      const data: CurriculumPayload = payload?.data ?? payload;
      setModules(data?.track?.modules ?? data?.modules ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load curriculum.");
    } finally {
      setLoading(false);
    }
  }, [trackId]);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);

  async function addModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/v1/admin/learning/tracks/${encodeURIComponent(trackId)}/modules`, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: moduleTitle, description: moduleDescription }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || `Module creation failed (HTTP ${response.status}).`);
      setModuleTitle(""); setModuleDescription(""); setNotice("Module added."); await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add module.");
    } finally { setSaving(false); }
  }

  async function addLesson(event: FormEvent<HTMLFormElement>, moduleId: string) {
    event.preventDefault();
    const values = lessonForms[moduleId] ?? { title: "", description: "", contentUrl: "" };
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/v1/admin/learning/modules/${encodeURIComponent(moduleId)}/lessons`, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: values.title, description: values.description, contentUrl: values.contentUrl || null }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || `Lesson creation failed (HTTP ${response.status}).`);
      setLessonForms((current) => ({ ...current, [moduleId]: { title: "", description: "", contentUrl: "" } }));
      setNotice("Lesson added."); await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to add lesson.");
    } finally { setSaving(false); }
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">CURRICULUM BUILDER</p><h2 className="mt-1 text-lg font-semibold">Modules and lessons</h2><p className="mt-1 text-xs text-slate-500">Add the learning structure before publishing the path.</p></div><button type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50">Refresh curriculum</button></div>
      {error && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">{notice}</p>}
      <form onSubmit={addModule} className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto]">
        <input required value={moduleTitle} onChange={(e) => setModuleTitle(e.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm" placeholder="New module title" />
        <input value={moduleDescription} onChange={(e) => setModuleDescription(e.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm" placeholder="Short description (optional)" />
        <button type="submit" disabled={saving} className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Add module</button>
      </form>
      {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading modules and lessons…</p> : modules.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No modules yet. Add the first module above.</p> : <div className="mt-5 space-y-4">{modules.map((module, index) => {
        const values = lessonForms[module.id] ?? { title: "", description: "", contentUrl: "" };
        return <article key={module.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[.14em] text-violet-700">MODULE {String(index + 1).padStart(2, "0")}</p><h3 className="mt-1 font-semibold">{module.title}</h3>{module.description && <p className="mt-1 text-xs text-slate-500">{module.description}</p>}</div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{module.lessons?.length ?? 0} lessons</span></div>
          <div className="mt-3 divide-y divide-slate-100">{(module.lessons ?? []).map((lesson) => <div key={lesson.id} className="py-3"><p className="text-sm font-semibold">{lesson.title}</p>{lesson.description && <p className="mt-1 text-xs text-slate-500">{lesson.description}</p>}{lesson.contentUrl && <p className="mt-1 break-all text-[10px] text-violet-700">{lesson.contentUrl}</p>}</div>)}</div>
          <form onSubmit={(event) => void addLesson(event, module.id)} className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2"><input required value={values.title} onChange={(e) => setLessonForms((current) => ({ ...current, [module.id]: { ...values, title: e.target.value } }))} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs" placeholder="Lesson title" /><input value={values.description} onChange={(e) => setLessonForms((current) => ({ ...current, [module.id]: { ...values, description: e.target.value } }))} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs" placeholder="Lesson description" /><input type="url" value={values.contentUrl} onChange={(e) => setLessonForms((current) => ({ ...current, [module.id]: { ...values, contentUrl: e.target.value } }))} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs sm:col-span-2" placeholder="Optional lesson resource URL (https://…)" /><button type="submit" disabled={saving} className="rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-bold text-violet-800 hover:bg-violet-50 disabled:opacity-50 sm:col-span-2">＋ Add lesson to this module</button></form>
        </article>;
      })}</div>}
    </section>
  );
}
