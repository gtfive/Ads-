"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Service = {
  service_key: string;
  title: string;
  description: string;
  category: string;
  route: string;
  status: "active" | "preview" | "planned" | "maintenance";
  requires_auth: boolean;
};

type Workspace = { id: string; name: string; slug: string; created_at: string };
type User = { id: string; email?: string };

const statusLabel: Record<Service["status"], string> = {
  active: "Available",
  preview: "Preview",
  planned: "Planned",
  maintenance: "Maintenance",
};

export default function HubPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [workspaceName, setWorkspaceName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const [catalogueResponse, authResponse] = await Promise.all([
        fetch("/api/v1/hub/services", { cache: "no-store" }),
        fetch("/api/v1/auth/me", { credentials: "same-origin", cache: "no-store" }),
      ]);
      const catalogue = await catalogueResponse.json().catch(() => ({}));
      if (!catalogueResponse.ok) throw new Error(catalogue.message || "Service directory is unavailable.");
      setServices(Array.isArray(catalogue.services) ? catalogue.services : []);
      if (authResponse.ok) {
        const auth = await authResponse.json().catch(() => ({}));
        setUser(auth.user || null);
        const workspaceResponse = await fetch("/api/v1/hub/workspaces", { credentials: "same-origin", cache: "no-store" });
        const workspacePayload = await workspaceResponse.json().catch(() => ({}));
        if (workspaceResponse.ok) setWorkspaces(Array.isArray(workspacePayload.workspaces) ? workspacePayload.workspaces : []);
      } else {
        setUser(null);
        setWorkspaces([]);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load Mission Agni Hub.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(services.map((service) => service.category)))], [services]);
  const visibleServices = useMemo(() => services.filter((service) => {
    const matchesCategory = category === "All" || service.category === category;
    const matchesQuery = !query.trim() || `${service.title} ${service.description} ${service.category}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  }), [services, category, query]);

  async function createWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setCreating(true);
    try {
      const response = await fetch("/api/v1/hub/workspaces", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: workspaceName }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "Workspace could not be created.");
      setWorkspaceName("");
      setNotice("Your workspace has been created.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Workspace creation failed.");
    } finally {
      setCreating(false);
    }
  }

  function openService(service: Service) {
    if (service.status === "maintenance" || service.status === "planned") {
      setNotice(`${service.title} is listed in the Hub but is not ready for use yet.`);
      return;
    }
    if (service.requires_auth && !user) {
      router.push(`/sign-up?next=${encodeURIComponent(service.route)}`);
      return;
    }
    if (service.route.startsWith("/") && !service.route.startsWith("//")) router.push(service.route);
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <section className="border-b border-slate-200 bg-[#081a31] text-white">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-orange-300">Mission Agni · Control Center</p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Your business technology hub.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">One place to discover services, access workspaces and manage your Mission Agni activity.</p>
            </div>
            <div className="flex items-center gap-2">
              {user ? <Link href="/profile" className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10">My account</Link> : <><Link href="/sign-in" className="rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10">Sign in</Link><Link href="/sign-up" className="rounded-xl bg-orange-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-orange-300">Create account</Link></>}
            </div>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Listed services</p><p className="mt-2 text-2xl font-extrabold">{services.length.toString().padStart(2, "0")}</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Your workspaces</p><p className="mt-2 text-2xl font-extrabold">{user ? workspaces.length.toString().padStart(2, "0") : "—"}</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/[.06] p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Account status</p><p className="mt-2 text-lg font-extrabold">{loading ? "Checking…" : user ? "Signed in" : "Guest access"}</p></div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-orange-700">Service directory</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight">Explore Mission Agni</h2><p className="mt-1 text-xs text-slate-500">Services are visible to everyone. Account access is required to use available services.</p></div>
            <label className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 sm:max-w-xs"><span className="text-slate-400">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services" className="min-w-0 flex-1 bg-transparent text-xs outline-none" /></label>
          </div>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[10px] font-bold ${category === item ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{item}</button>)}</div>
          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-800">{notice}</p>}
          {loading ? <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading service directory…</div> : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {visibleServices.map((service) => <article key={service.service_key} className="flex min-h-[205px] flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3"><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[9px] font-extrabold uppercase tracking-wide text-slate-600">{service.category}</span><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${service.status === "active" ? "bg-emerald-50 text-emerald-700" : service.status === "preview" ? "bg-blue-50 text-blue-700" : service.status === "maintenance" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{statusLabel[service.status]}</span></div>
                <h3 className="mt-4 text-base font-extrabold">{service.title}</h3><p className="mt-2 flex-1 text-xs leading-5 text-slate-500">{service.description}</p>
                <button type="button" onClick={() => openService(service)} className="mt-4 flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-[11px] font-bold text-white transition hover:bg-slate-700">{service.status === "planned" ? "View details" : user ? "Open service" : "Sign up to use"} <span className="ml-2">→</span></button>
              </article>)}
            </div>
          )}
          {!loading && visibleServices.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">No services match your search.</p>}
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between"><div><p className="text-[10px] font-extrabold uppercase tracking-wider text-orange-700">Workspace</p><h2 className="mt-1 text-lg font-extrabold">Your workspace</h2></div><span className="text-xl">▦</span></div>
            {!user ? <><p className="mt-3 text-xs leading-5 text-slate-500">Create an account to set up your private business workspace and manage your activity.</p><Link href="/sign-up" className="mt-4 flex h-10 items-center justify-center rounded-xl bg-orange-400 text-xs font-extrabold text-slate-950">Create account</Link></> : <>
              <form onSubmit={createWorkspace} className="mt-4 space-y-2"><label htmlFor="workspace-name" className="text-[11px] font-bold text-slate-700">Workspace name</label><input id="workspace-name" value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} minLength={2} maxLength={100} required placeholder="e.g. My Business" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-orange-400" /><button disabled={creating} className="h-10 w-full rounded-lg bg-slate-900 text-xs font-bold text-white disabled:opacity-50">{creating ? "Creating…" : "Create workspace"}</button></form>
              <div className="mt-5 border-t border-slate-100 pt-4"><p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Your workspaces</p>{workspaces.length ? <div className="mt-3 space-y-2">{workspaces.map((workspace) => <div key={workspace.id} className="rounded-xl bg-slate-50 px-3 py-3"><p className="text-xs font-bold text-slate-800">{workspace.name}</p><p className="mt-1 text-[10px] text-slate-400">{workspace.slug}</p></div>)}</div> : <p className="mt-2 text-xs text-slate-500">No workspace created yet.</p>}</div>
            </>}
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Account & security</p><h3 className="mt-2 text-sm font-extrabold">One account. Controlled access.</h3><p className="mt-2 text-xs leading-5 text-slate-500">Your account is used to protect workspace data and control access to Mission Agni services.</p>{user ? <Link href="/profile" className="mt-4 inline-flex text-xs font-bold text-blue-700">Manage account →</Link> : <Link href="/sign-up" className="mt-4 inline-flex text-xs font-bold text-blue-700">Create secure account →</Link>}</section>
        </aside>
      </div>
    </main>
  );
}
