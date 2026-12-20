"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/ui/page-header";

type Integration = { id: string; provider_key: string; provider_name: string; category: string; status: string; capabilities: string[]; last_checked_at: string | null; last_error_safe: string | null; updated_at: string };
const labels: Record<string,string> = { not_configured: "Not configured", pending: "Pending", connected: "Connected", error: "Needs attention", disabled: "Disabled" };
export default function IntegrationsPage() {
  const [items,setItems] = useState<Integration[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  useEffect(() => { let active = true; (async () => {
    try { const response = await fetch("/api/v1/hub/integrations",{cache:"no-store"}); const payload = await response.json(); if(!response.ok) throw new Error(payload.message || "Integration registry could not be loaded."); if(active) setItems(Array.isArray(payload.integrations)?payload.integrations:[]); }
    catch(e) { if(active) setError(e instanceof Error?e.message:"Integration registry could not be loaded."); }
    finally { if(active) setLoading(false); }
  })(); return () => { active = false; }; },[]);
  return <AppShell active="accounts"><main className="space-y-6">
    <PageHeader title="Platform integrations" description="Server-backed provider registry. A provider is marked connected only after its real credentials and health checks are implemented." />
    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    <section className="grid gap-3 sm:grid-cols-3"><article className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Registered providers</p><p className="mt-2 text-2xl font-bold">{items.length}</p></article><article className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Connected</p><p className="mt-2 text-2xl font-bold">{items.filter(x=>x.status==="connected").length}</p></article><article className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs text-slate-500">Awaiting setup</p><p className="mt-2 text-2xl font-bold">{items.filter(x=>x.status==="not_configured").length}</p></article></section>
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">{loading?<p className="p-10 text-center text-sm text-slate-500">Loading integration registry…</p>:items.length===0?<p className="p-10 text-center text-sm text-slate-500">No providers are registered.</p>:<div className="divide-y divide-slate-100">{items.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div className="min-w-0"><h2 className="font-semibold text-slate-900">{item.provider_name}</h2><p className="mt-1 text-xs text-slate-500">{item.category} · {item.capabilities.join(" · ")}</p>{item.last_error_safe&&<p className="mt-1 text-xs text-rose-600">{item.last_error_safe}</p>}</div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${item.status==="connected"?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-800"}`}>{labels[item.status]||item.status}</span></article>)}</div>}</section>
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Security: provider credentials are not stored in this registry. Live connection setup will use server-side secrets or a dedicated secret vault; this page never asks you to paste API keys into public settings.</p>
  </main></AppShell>;
}
