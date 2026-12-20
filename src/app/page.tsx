"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type HubService = {
  service_key: string;
  title: string;
  description: string;
  category: string;
  route: string;
  status: "active" | "preview" | "planned" | "maintenance";
};

type Track = {
  id: string;
  slug?: string;
  name: string;
  category: string;
  level: string;
  duration: string;
  description: string;
};

const fallbackServices: HubService[] = [
  { service_key: "ads", title: "Ads & Campaign Management", description: "Campaign planning, lead tracking, conversion-focused follow-up and performance reporting for growing businesses.", category: "Active service", route: "/campaigns", status: "active" },
  { service_key: "analytics", title: "Performance Analytics", description: "Understand spend, enquiries, qualified leads and customer outcomes with clear, source-aware reporting.", category: "Marketing intelligence", route: "/analytics", status: "preview" },
  { service_key: "business", title: "Business Solutions", description: "Digital operations, client workspaces and practical business tools are being developed.", category: "Business", route: "/business-solutions", status: "preview" },
  { service_key: "ai-tools", title: "AI Tools & Studio", description: "Focused AI utilities for creative and business workflows.", category: "AI", route: "/ai-studio", status: "preview" },
  { service_key: "assistant", title: "AI Assistant", description: "An assistant experience for guided workflows and knowledge support.", category: "AI", route: "/ai-assistant", status: "planned" },
  { service_key: "integrations", title: "API & Integrations", description: "Secure connections to supported platforms and services.", category: "Platform", route: "/integrations", status: "planned" },
  { service_key: "learning", title: "Learning Discovery", description: "Learning paths, skills and career discovery for students and lifelong learners.", category: "Learning", route: "/learning", status: "preview" },
];

const sampleTracks: Track[] = [
  { id: "digital-marketing", name: "Digital Marketing & Ads", category: "Business", level: "Beginner", duration: "6 modules", description: "Understand digital marketing, campaign planning and measurement." },
  { id: "data-literacy", name: "Data Analytics", category: "Technology", level: "Intermediate", duration: "7 modules", description: "Explore data, dashboards and practical decision-making." },
  { id: "web-development", name: "Web Development", category: "Technology", level: "Beginner", duration: "8 modules", description: "Learn the fundamentals behind modern websites." },
];

const statusLabel: Record<HubService["status"], string> = {
  active: "Active service",
  preview: "In development",
  planned: "Planned",
  maintenance: "Maintenance",
};

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="Mission Agni home" className="inline-flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-cyan-300 via-sky-500 to-blue-700 text-xl font-black text-white shadow-lg shadow-sky-950/30">✦</span>
      <span className="leading-tight"><span className={"block text-[15px] font-extrabold tracking-[-.04em] " + (light ? "text-white" : "text-slate-950")}>MISSION AGNI</span><span className="mt-0.5 block text-[9px] font-semibold tracking-[.2em] text-slate-500">BUSINESS · TECHNOLOGY · GROWTH</span></span>
    </Link>
  );
}

function Arrow() {
  return <span aria-hidden="true" className="ml-2 inline-block transition-transform group-hover:translate-x-1">↗</span>;
}

export default function Home() {
  const [services, setServices] = useState<HubService[]>(fallbackServices);
  const [tracks, setTracks] = useState<Track[]>(sampleTracks);
  const [search, setSearch] = useState("");
  const [catalogueMode, setCatalogueMode] = useState<"loading" | "live" | "sample">("loading");
  const [siteConfig, setSiteConfig] = useState<{ siteTitle?: string; banner?: string; siteDescription?: string; ctaText?: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/hub/services", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("Service catalogue unavailable");
        const rows = Array.isArray(payload.services) ? payload.services : [];
        if (active && rows.length) setServices(rows);
      }).catch(() => undefined);

    fetch("/api/v1/learning/tracks", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error("Learning catalogue unavailable");
        const data = payload?.data ?? payload;
        const rows = Array.isArray(data) ? data : data?.tracks ?? [];
        if (!active) return;
        if (rows.length) {
          setTracks(rows.slice(0, 3).map((item: Record<string, unknown>, index: number) => ({
            id: String(item.id ?? item.slug ?? index),
            slug: String(item.slug ?? item.id ?? ""),
            name: String(item.title ?? item.name ?? "Learning path"),
            category: String(item.category ?? "Learning"),
            level: String(item.level ?? "All levels"),
            duration: item.modulesCount ? String(item.modulesCount) + " modules" : "Self-paced",
            description: String(item.description ?? "Build practical skills through structured learning."),
          })));
          setCatalogueMode("live");
        } else setCatalogueMode("sample");
      }).catch(() => { if (active) setCatalogueMode("sample"); });

    fetch("/api/v1/hub/website-settings", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("Published settings unavailable");
        return payload.published;
      }).then((config) => { if (active && config && typeof config === "object") setSiteConfig(config); })
      .catch(() => undefined);

    return () => { active = false; };
  }, []);

  const visibleServices = useMemo(() => services
    .filter((service) => service.service_key !== "ads" && service.service_key !== "learning")
    .filter((service) => (service.title + " " + service.description + " " + service.category).toLowerCase().includes(search.trim().toLowerCase())), [services, search]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fc] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-2xl">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Brand />
          <div className="hidden items-center gap-3 sm:flex">
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">First active service</span>
            <Link href="/sign-in" className="rounded-full px-4 py-2 text-[12px] font-bold text-slate-700 hover:bg-slate-100">Sign in</Link>
            <Link href="/sign-up" className="rounded-full bg-slate-950 px-5 py-2.5 text-[12px] font-bold text-white shadow-lg shadow-slate-900/10 hover:bg-blue-700">Get started</Link>
          </div>
          <Link href="/sign-in" className="rounded-full bg-slate-950 px-4 py-2.5 text-[11px] font-bold text-white sm:hidden">Sign in</Link>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[#07182f] text-white">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_78%_28%,rgba(37,99,235,.34),transparent_34%),radial-gradient(ellipse_at_20%_100%,rgba(14,165,233,.18),transparent_38%)]" />
        <div className="absolute right-[-10%] top-[-10%] -z-10 hidden h-[620px] w-[620px] rounded-full border border-sky-200/10 lg:block" />
        <div className="absolute right-[5%] top-[8%] -z-10 hidden h-[480px] w-[480px] rounded-full border border-sky-200/15 lg:block" />
        <div className="mx-auto grid min-h-[580px] max-w-[1440px] items-center gap-12 px-5 py-16 sm:px-8 lg:min-h-[650px] lg:grid-cols-[1.08fr_.92fr] lg:px-12">
          <div className="max-w-[700px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[.08] px-4 py-2 text-[10px] font-bold tracking-[.18em] text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> MISSION AGNI · ACTIVE SERVICE</div>
            <h1 className="mt-7 text-[clamp(2.8rem,6.2vw,5.6rem)] font-semibold leading-[1.01] tracking-[-.065em]">Turn ad clicks into <span className="text-sky-300">real customers.</span></h1>
            <p className="mt-6 max-w-[590px] text-[15px] leading-8 text-slate-300 sm:text-base">{siteConfig?.siteDescription || "We help businesses manage campaigns, understand what happens after the click, follow up with interested leads and measure the outcomes that matter."}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/campaigns" className="group inline-flex items-center rounded-full bg-sky-400 px-7 py-4 text-[12px] font-extrabold text-slate-950 shadow-xl shadow-sky-950/30 hover:-translate-y-0.5 hover:bg-sky-300">Explore Ads Management <Arrow /></Link>
              <Link href="/sign-up?role=business" className="group inline-flex items-center rounded-full border border-white/20 bg-white/[.06] px-7 py-4 text-[12px] font-bold text-white backdrop-blur hover:bg-white/10">Talk about your business <Arrow /></Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-[10px] font-semibold tracking-wide text-slate-400"><span>CAMPAIGN MANAGEMENT</span><span>LEAD FOLLOW-UP</span><span>CONVERSION ANALYTICS</span></div>
          </div>
          <div className="relative hidden min-h-[430px] lg:block">
            <div className="absolute right-2 top-8 w-[390px] rounded-[28px] border border-white/15 bg-white/[.07] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.18em] text-sky-200">CUSTOMER JOURNEY</span><span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[9px] font-bold text-emerald-200">OUR SERVICE MODEL</span></div>
              <div className="mt-7 space-y-3">
                {[
                  ["01","Ads & campaigns","Plan, launch and manage campaigns"],
                  ["02","Visitor & lead capture","Understand visits and capture enquiries"],
                  ["03","Permission-based follow-up","Reconnect with people who opt in"],
                  ["04","Sales & outcome reporting","Measure qualified leads and customer results"],
                ].map(([n,title,desc]) => <div key={n} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/30 p-4"><span className="text-sm font-black text-sky-300">{n}</span><div><p className="text-xs font-bold text-white">{title}</p><p className="mt-1 text-[10px] text-slate-400">{desc}</p></div></div>)}
              </div>
              <p className="mt-4 text-[9px] leading-5 text-slate-400">No guaranteed sales claims. Campaign outcomes are measured using verified client and platform data.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-5 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:px-12">
          {[["01","Manage campaigns","Plan budgets, objectives, audiences and creative."],["02","Recover opportunities","Track enquiries and follow up with consent."],["03","Measure business outcomes","Report leads, conversions, cost and revenue where verified."]].map(([n,title,desc]) => <div key={n} className="flex gap-4"><span className="pt-0.5 text-xs font-extrabold tracking-widest text-blue-600">{n}</span><div><h2 className="text-sm font-extrabold text-slate-900">{title}</h2><p className="mt-1.5 text-xs leading-5 text-slate-500">{desc}</p></div></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div><p className="text-[10px] font-extrabold tracking-[.22em] text-blue-700">OUR FIRST ACTIVE PRODUCT</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-slate-950 sm:text-4xl">Beyond clicks. Focused on conversion.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">The work does not stop when someone visits a website. We organize the journey from campaign to enquiry, follow-up and customer outcome.</p></div>
          <Link href="/campaigns" className="group inline-flex shrink-0 items-center text-xs font-extrabold text-blue-700 hover:text-blue-900">Explore the service <Arrow /></Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[["Campaign strategy","Objectives, audience, budget and channel planning","01"],["Lead management","Capture enquiries and keep every follow-up organized","02"],["Follow-up automation","Permission-based reminders through approved channels","03"],["Performance reporting","Spend, CPL, qualified leads and outcomes","04"]].map(([title,desc,n]) => <article key={n} className="rounded-[22px] border border-slate-200 bg-white p-6 shadow-[0_5px_24px_rgba(15,23,42,.035)]"><span className="text-[10px] font-extrabold tracking-widest text-blue-600">{n}</span><h3 className="mt-5 text-base font-bold text-slate-950">{title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{desc}</p></article>)}
        </div>
      </section>

      <section className="bg-[#edf3fb]">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[10px] font-extrabold tracking-[.2em] text-blue-700">THE WIDER ECOSYSTEM</p><h2 className="mt-3 text-2xl font-semibold tracking-[-.04em] text-slate-950 sm:text-3xl">More services are on the way.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">They remain part of Mission Agni. We will activate each product as it is ready.</p></div><label className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:max-w-[280px]"><span className="text-slate-400">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search other services" placeholder="Search other services..." className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400" /></label></div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleServices.map((service) => <article key={service.service_key} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-sm font-black text-slate-600">✧</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold text-slate-900">{service.title}</h3><span className={"rounded-full px-2.5 py-1 text-[9px] font-bold " + (service.status === "active" ? "bg-emerald-50 text-emerald-700" : service.status === "maintenance" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600")}>{statusLabel[service.status]}</span></div><p className="mt-2 text-xs leading-5 text-slate-500">{service.description}</p><Link href={service.route || "/hub"} className="mt-3 inline-flex text-[10px] font-extrabold text-blue-700">View status ↗</Link></div></article>)}
          </div>
          {visibleServices.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No services match that search.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="rounded-[28px] bg-[#081b35] px-7 py-9 text-white sm:px-10 lg:px-14 lg:py-12">
          <p className="text-[10px] font-extrabold tracking-[.2em] text-sky-300">FOR STUDENTS & LIFELONG LEARNERS</p>
          <div className="mt-3 flex flex-col justify-between gap-6 lg:flex-row lg:items-center"><div><h2 className="text-2xl font-semibold tracking-[-.04em] sm:text-3xl">Learning Discovery stays in the ecosystem.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Explore learning paths, skills and career discovery. This area is available separately while our first business service remains focused on client growth.</p></div><Link href="/learning" className="group inline-flex shrink-0 items-center rounded-full bg-white px-6 py-3.5 text-xs font-extrabold text-slate-950 hover:bg-sky-100">Explore Learning Discovery <Arrow /></Link></div>
          <div className="mt-7 grid gap-3 md:grid-cols-3">{tracks.map((track) => <article key={track.id} className="rounded-2xl border border-white/10 bg-white/[.06] p-5"><div className="flex items-center justify-between"><span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-sky-200">{track.category}</span><span className="text-[10px] text-slate-400">{track.duration}</span></div><h3 className="mt-4 text-sm font-bold text-white">{track.name}</h3><p className="mt-2 text-[11px] leading-5 text-slate-300">{track.description}</p><Link href={`/learning/${encodeURIComponent(track.slug || track.id)}`} className="mt-4 inline-flex text-[10px] font-extrabold text-sky-200">View path ↗</Link></article>)}</div>
          <p className="mt-4 text-center text-[9px] text-slate-400">{catalogueMode === "live" ? "Showing published learning paths" : catalogueMode === "sample" ? "Preview examples · full catalogue in Learning Discovery" : "Loading learning paths…"}</p>
        </div>
      </section>

      <footer className="bg-[#06152a] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12">
          <div><Brand light /><p className="mt-5 max-w-xs text-xs leading-6 text-slate-400">Campaign management and customer-growth services, with more digital products coming over time.</p></div>
          <div><h2 className="text-[10px] font-extrabold tracking-[.18em] text-slate-300">EXPLORE</h2><div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-400"><Link href="/campaigns" className="hover:text-white">Ads & Campaigns</Link><Link href="/analytics" className="hover:text-white">Analytics</Link><Link href="/hub" className="hover:text-white">All Services</Link><Link href="/learning" className="hover:text-white">Learning Discovery</Link></div></div>
          <div><h2 className="text-[10px] font-extrabold tracking-[.18em] text-slate-300">ACCOUNT & SUPPORT</h2><div className="mt-4 grid gap-3 text-xs text-slate-400"><Link href="/sign-in" className="hover:text-white">Sign in</Link><Link href="/sign-up" className="hover:text-white">Create account</Link><Link href="/support" className="hover:text-white">Help & Support</Link></div></div>
        </div>
        <div className="border-t border-white/10"><div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-5 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"><span>© 2026 Mission Agni. All rights reserved.</span><span>Founder: Vikas Kumar</span></div></div>
      </footer>
    </main>
  );
}
