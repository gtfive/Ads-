"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Resource = {
  id: string;
  title: string;
  resourceType: "free_resource" | "enrollable_course";
  url: string;
  summary: string;
  providerName: string;
  providerKey: string;
  providerWebsite: string;
  languageCodes: string[];
  topicTags: string[];
  goalTypes: string[];
  difficulty: string;
  costModel: string;
  reviewStatus: "pending_review" | "approved" | "rejected";
  sourceRecordUrl: string | null;
  sourceLicense: string | null;
  reviewNote: string | null;
  isPublished: boolean;
};

type ImportRow = {
  providerKey: string;
  providerName: string;
  providerWebsite: string;
  resourceType: "free_resource" | "enrollable_course";
  title: string;
  summary: string;
  url: string;
  languageCodes: string[];
  topicTags?: string[];
  goalTypes?: string[];
  skillTags?: string[];
  difficulty?: string;
  costModel?: string;
  sourceRecordUrl?: string;
  sourceLicense?: string;
};

const endpoint = "/api/v1/admin/learning/resources";
const sample = [
  {
    providerKey: "example-learning",
    providerName: "Example Learning",
    providerWebsite: "https://example.org",
    resourceType: "free_resource",
    title: "Example learning guide",
    summary: "A practical guide. Replace this sample with a real, reviewed resource.",
    url: "https://example.org/guide",
    languageCodes: ["en"],
    topicTags: ["digital-skills"],
    goalTypes: ["employment", "entrepreneurship"],
    skillTags: ["research"],
    difficulty: "beginner",
    costModel: "free",
    sourceRecordUrl: "https://example.org/about-this-guide",
    sourceLicense: "Link only; no content copied"
  }
];

function parseCsv(text: string): ImportRow[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell.trim()); cell = "";
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) throw new Error("CSV needs a header row and at least one resource row.");
  const headers = rows[0].map((value) => value.replace(/^\uFEFF/, "").trim());
  const values = (record: string[], key: string) => record[headers.indexOf(key)] || "";
  return rows.slice(1).map((record) => ({
    providerKey: values(record, "providerKey"),
    providerName: values(record, "providerName"),
    providerWebsite: values(record, "providerWebsite"),
    resourceType: values(record, "resourceType") as ImportRow["resourceType"],
    title: values(record, "title"),
    summary: values(record, "summary"),
    url: values(record, "url"),
    languageCodes: values(record, "languageCodes").split(/[|;]/).map((v) => v.trim()).filter(Boolean),
    topicTags: values(record, "topicTags").split(/[|;]/).map((v) => v.trim()).filter(Boolean),
    goalTypes: values(record, "goalTypes").split(/[|;]/).map((v) => v.trim()).filter(Boolean),
    skillTags: values(record, "skillTags").split(/[|;]/).map((v) => v.trim()).filter(Boolean),
    difficulty: values(record, "difficulty") || "unspecified",
    costModel: values(record, "costModel") || "unknown",
    sourceRecordUrl: values(record, "sourceRecordUrl"),
    sourceLicense: values(record, "sourceLicense"),
  }));
}

export default function ResourceAdminPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [counts, setCounts] = useState({ total: 0, pending: 0, published: 0, rejected: 0 });
  const [filter, setFilter] = useState("pending_review");
  const [payloadText, setPayloadText] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [reviewNote, setReviewNote] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadResources = useCallback(async () => {
    setError("");
    try {
      const query = filter === "all" ? "" : `?reviewStatus=${encodeURIComponent(filter)}`;
      const response = await fetch(endpoint + query, { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || `Unable to load resources (HTTP ${response.status}).`);
      setResources(data.resources || []);
      setCounts(data.counts || { total: 0, pending: 0, published: 0, rejected: 0 });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load the resource queue.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { void loadResources(); }, [loadResources]);

  async function readImportFile(file?: File) {
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      setPayloadText(file.name.toLowerCase().endsWith(".csv") ? text : JSON.stringify(JSON.parse(text), null, 2));
      if (!sourceLabel) setSourceLabel(file.name);
    } catch {
      setError("Could not read that file. Upload a valid JSON or CSV file.");
    }
  }

  async function importResources() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const trimmed = payloadText.trim();
      let rows: ImportRow[];
      if (trimmed.startsWith("[")) {
        const parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) throw new Error("JSON import must be an array of resource objects.");
        rows = parsed;
      } else {
        rows = parseCsv(trimmed);
      }
      if (!sourceLabel.trim()) throw new Error("Enter an import source label.");
      const response = await fetch(endpoint + "/import", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceLabel: sourceLabel.trim(), resources: rows }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || `Import failed (HTTP ${response.status}).`);
      setNotice(`Import checked: ${data.accepted.length} added to review, ${data.rejected.length} rejected. Batch ${data.batchId}.`);
      setPayloadText("");
      await loadResources();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The resource import failed.");
    } finally {
      setBusy(false);
    }
  }

  async function review(resource: Resource, decision: "approve" | "reject") {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`${endpoint}/${encodeURIComponent(resource.id)}/review`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reviewNote: reviewNote[resource.id] || "" }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || `Review failed (HTTP ${response.status}).`);
      setNotice(decision === "approve" ? "Resource verified and published." : "Resource rejected and kept unpublished.");
      await loadResources();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update the review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f7fd] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 lg:px-10">
        <Link href="/admin/learning" className="text-xs font-semibold text-blue-700 hover:text-blue-900">← Learning management</Link>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.2em] text-blue-700">MISSION SKY · RESOURCE ENGINE R2</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Resource manager</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Import real learning links, check duplicates and review each record before it appears to learners.</p>
          </div>
          <button type="button" onClick={() => { setLoading(true); void loadResources(); }} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50">Refresh queue</button>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Catalogue records", counts.total],
            ["Waiting for review", counts.pending],
            ["Published", counts.published],
            ["Rejected", counts.rejected],
          ].map(([label, value]) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p></div>)}
        </div>

        {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
        {notice && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-[10px] font-extrabold tracking-[.16em] text-blue-700">BULK IMPORT</p><h2 className="mt-1 text-lg font-semibold">Add resource records</h2><p className="mt-1 text-xs leading-5 text-slate-500">JSON array or CSV. Up to 500 rows per batch. Imported records stay unpublished.</p></div>
            <a href="data:application/json;charset=utf-8,%5B%5D" download="mission-sky-resources.json" className="text-xs font-bold text-blue-700 hover:text-blue-900">Download empty JSON template</a>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr]">
            <label className="block"><span className="text-xs font-semibold text-slate-700">Import source label</span><input value={sourceLabel} onChange={(e) => setSourceLabel(e.target.value)} maxLength={160} placeholder="e.g. Official provider directory" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400" /></label>
            <label className="block"><span className="text-xs font-semibold text-slate-700">Choose JSON or CSV file</span><input type="file" accept=".json,.csv,application/json,text/csv" onChange={(e) => void readImportFile(e.target.files?.[0])} className="mt-2 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold" /></label>
          </div>
          <label className="mt-4 block"><span className="text-xs font-semibold text-slate-700">Resource data</span><textarea rows={9} value={payloadText} onChange={(e) => setPayloadText(e.target.value)} placeholder={JSON.stringify(sample, null, 2)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-mono text-[11px] leading-5 outline-none focus:border-blue-400" /></label>
          <p className="mt-2 text-[11px] leading-5 text-slate-500">Required: providerKey, providerName, providerWebsite, resourceType, title, summary, HTTPS url and languageCodes. Include sourceRecordUrl so an admin can verify the source before publishing. CSV list fields use | between values.</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setPayloadText(JSON.stringify(sample, null, 2))} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Load sample</button>
            <button type="button" disabled={busy || !payloadText.trim() || !sourceLabel.trim()} onClick={() => void importResources()} className="rounded-xl bg-blue-700 px-5 py-3 text-xs font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{busy ? "Processing…" : "Validate and import"}</button>
          </div>
        </section>

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div><h2 className="text-sm font-bold">Review queue</h2><p className="mt-1 text-xs text-slate-500">Only approved and verified resources can be published.</p></div>
            <select value={filter} onChange={(e) => { setLoading(true); setFilter(e.target.value); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold"><option value="pending_review">Pending review</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All records</option></select>
          </div>
          {loading ? <div className="p-8 text-center text-sm text-slate-500">Loading resources…</div> : resources.length === 0 ? <div className="p-10 text-center"><p className="text-sm font-semibold">No resources in this queue yet</p><p className="mt-2 text-xs text-slate-500">Import genuine resources above. Do not add placeholder records to reach the 1,000 target.</p></div> :
            <div className="divide-y divide-slate-100">
              {resources.map((resource) => <article key={resource.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{resource.title}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{resource.resourceType === "free_resource" ? "Free resource" : "Enrollable course"}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">{resource.reviewStatus.replace("_", " ")}</span></div>
                    <p className="mt-1 text-xs text-slate-500">{resource.providerName} · {resource.costModel} · {resource.difficulty}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{resource.summary}</p>
                    <p className="mt-2 break-all text-xs"><a href={resource.url} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">Open resource ↗</a><span className="mx-2 text-slate-300">·</span><a href={resource.providerWebsite} target="_blank" rel="noreferrer" className="text-slate-500 hover:underline">Provider website ↗</a></p>
                    <p className="mt-2 text-[11px] text-slate-500">Languages: {resource.languageCodes.join(", ")} · Topics: {resource.topicTags.join(", ") || "Not tagged"}</p>
                    {resource.sourceRecordUrl && <p className="mt-2 break-all text-[11px]"><a href={resource.sourceRecordUrl} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">Source evidence ↗</a></p>}
                    {resource.reviewStatus === "pending_review" && <div className="mt-4 max-w-2xl"><label className="text-[11px] font-semibold text-slate-600">Review note (optional)<input value={reviewNote[resource.id] || ""} onChange={(e) => setReviewNote((current) => ({ ...current, [resource.id]: e.target.value }))} maxLength={1000} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-blue-400" placeholder="What did you verify?" /></label></div>}
                  </div>
                  {resource.reviewStatus === "pending_review" && <div className="flex shrink-0 gap-2"><button type="button" disabled={busy || !resource.sourceRecordUrl} onClick={() => void review(resource, "approve")} title={!resource.sourceRecordUrl ? "Add source evidence URL before approving" : "Mark verified and publish"} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40">Approve & publish</button><button type="button" disabled={busy} onClick={() => void review(resource, "reject")} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40">Reject</button></div>}
                </div>
              </article>)}
            </div>}
        </section>
        <footer className="mt-8 border-t border-slate-200 pt-5 text-[11px] text-slate-400">Mission Sky · Resource Engine · Import does not grant permission to copy or host third-party course content.</footer>
      </div>
    </main>
  );
}
