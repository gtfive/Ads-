"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/ui/page-header";

type Notice = { id: string; event_type: string; title: string; message: string; severity: "info" | "success" | "warning" | "critical"; action_url: string | null; read_at: string | null; created_at: string };
export default function NotificationsPage() {
  const [items, setItems] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/v1/hub/notifications?limit=50", { cache: "no-store" })
      .then(async response => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Notifications could not be loaded.");
        if (active) {
          setItems(Array.isArray(payload.notifications) ? payload.notifications : []);
          setUnread(Number(payload.unreadCount) || 0);
        }
      })
      .catch(e => {
        if (active) setError(e instanceof Error ? e.message : "Notifications could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  async function markRead(id?: string) {
    setBusy(id || "all");
    try {
      const response = await fetch("/api/v1/hub/notifications", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(id ? { action: "mark_read", id } : { action: "mark_all_read" }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Could not update notifications.");
      setItems(current => current.map(item => !id || item.id === id ? { ...item, read_at: item.read_at || new Date().toISOString() } : item));
      setUnread(current => Math.max(0, current - (Number(payload.updated) || 0)));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update notifications."); }
    finally { setBusy(""); }
  }
  return <AppShell active="notifications"><main className="space-y-6">
    <PageHeader title="Activity & notifications" description="Live release workflow alerts from Mission Agni's database." />
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
      <div><p className="text-xs text-slate-500">Unread notifications</p><p className="mt-1 text-2xl font-bold text-slate-950">{unread}</p></div>
      <button onClick={() => void markRead()} disabled={unread === 0 || busy !== ""} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40">{busy === "all" ? "Updating…" : "Mark all as read"}</button>
    </section>
    {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {loading ? <p className="p-10 text-center text-sm text-slate-500">Loading your real notification inbox…</p> :
       items.length === 0 ? <div className="p-12 text-center"><p className="font-semibold text-slate-800">No notifications yet</p><p className="mt-1 text-sm text-slate-500">Release workflow events will appear here when they happen.</p></div> :
       <div className="divide-y divide-slate-100">{items.map(item => <article key={item.id} className={`flex flex-wrap items-start gap-4 p-5 ${item.read_at ? "" : "bg-blue-50/50"}`}>
         <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.severity === "warning" || item.severity === "critical" ? "bg-amber-500" : item.severity === "success" ? "bg-emerald-500" : "bg-blue-500"}`} />
         <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>{!item.read_at && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">NEW</span>}</div>
           {item.message && <p className="mt-1 text-sm text-slate-600">{item.message}</p>}
           <time className="mt-2 block text-xs text-slate-400">{new Date(item.created_at).toLocaleString()}</time>
           {item.action_url && <Link className="mt-2 inline-block text-xs font-semibold text-blue-700 hover:underline" href={item.action_url}>Open workflow →</Link>}
         </div>
         {!item.read_at && <button onClick={() => void markRead(item.id)} disabled={busy !== ""} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 disabled:opacity-40">{busy === item.id ? "Saving…" : "Mark read"}</button>}
       </article>)}</div>}
    </section>
  </main></AppShell>;
}
