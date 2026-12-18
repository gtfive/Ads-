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
  { service_key: "business", title: "Business Solutions", description: "Digital systems and practical tools to help businesses operate and grow.", category: "Business", route: "/business-solutions", status: "active" },
  { service_key: "ads", title: "Ads & Campaign Management", description: "Plan campaigns, organize accounts and understand performance in one workspace.", category: "Marketing", route: "/campaigns", status: "active" },
  { service_key: "ai-tools", title: "AI Tools", description: "Explore focused AI utilities for everyday creative and business workflows.", category: "AI", route: "/ai-studio", status: "preview" },
  { service_key: "products", title: "Products", description: "Discover digital products and services from the Mission Agni ecosystem.", category: "Platform", route: "/products", status: "preview" },
  { service_key: "analytics", title: "Analytics", description: "Turn activity and campaign data into clearer, actionable insights.", category: "Business", route: "/analytics", status: "active" },
  { service_key: "learning", title: "Learning & Career Discovery", description: "Explore learning paths, skills and opportunities for your next step.", category: "Learning", route: "/learning", status: "active" },
  { service_key: "assistant", title: "AI Assistant", description: "Get guided help as you explore tools, workflows and platform resources.", category: "AI", route: "/ai-assistant", status: "preview" },
  { service_key: "integrations", title: "Integrations", description: "Connect digital tools and services as supported integrations become available.", category: "Platform", route: "/integrations", status: "planned" },
  { service_key: "marketplace", title: "Marketplace", description: "A place to discover digital services, capabilities and future partner offers.", category: "Platform", route: "/marketplace", status: "planned" },
  { service_key: "developers", title: "Developer Services", description: "Explore APIs, technical resources and tools for builders.", category: "Technology", route: "/developers", status: "planned" },
  { service_key: "workspace", title: "Workspace", description: "Bring your projects and platform activity together in one organized space.", category: "Productivity", route: "/hub", status: "active" },
  { service_key: "support", title: "Help & Support", description: "Find guidance and support when you need help using the platform.", category: "Support", route: "/support", status: "active" },
];

const sampleTracks: Track[] = [
  { id: "digital-marketing", name: "Digital Marketing", category: "Business", level: "Beginner", duration: "6 modules", description: "Learn SEO, social media, content strategy and campaign measurement." },
  { id: "web-development", name: "Web Development", category: "Technology", level: "Beginner", duration: "8 modules", description: "Turn ideas into real websites with modern web fundamentals." },
  { id: "data-literacy", name: "Data Analytics", category: "Technology", level: "Intermediate", duration: "7 modules", description: "Explore data, build dashboards and make confident decisions." },
];

const statusLabel: Record<HubService["status"], string> = {
  active: "Available",
  preview: "Preview",
  planned: "Planned",
  maintenance: "Maintenance",
};

function Brand({ light = false, name = "MISSION AGNI" }: { light?: boolean; name?: string }) {
  return (
    <Link href="/" aria-label="Mission Agni home" className="inline-flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-cyan-300 via-sky-500 to-blue-700 text-xl font-black text-white shadow-lg shadow-sky-950/30">✦</span>
      <span className="leading-tight"><span className={"block text-[15px] font-extrabold tracking-[-.04em] " + (light ? "text-white" : "text-slate-950")}>{name.toUpperCase()}</span><span className="mt-0.5 block text-[9px] font-semibold tracking-[.2em] text-slate-500">LEARN · BUILD · GROW</span></span>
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [catalogueMode, setCatalogueMode] = useState<"loading" | "live" | "sample">("loading");
  const [siteConfig, setSiteConfig] = useState<{ siteTitle?: string; banner?: string; siteDescription?: string; ctaText?: string; publicLinks?: { id: string; label: string; href: string; visible: boolean }[] } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/hub/services", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("Service catalogue unavailable");
        const rows = Array.isArray(payload.services) ? payload.services : [];
        if (active && rows.length) setServices(rows);
      })
      .catch(() => undefined);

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
        } else {
          setCatalogueMode("sample");
        }
      })
      .catch(() => { if (active) setCatalogueMode("sample"); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/hub/website-settings", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("Published website settings unavailable");
        return payload.published;
      })
      .then((config) => { if (active && config && typeof config === "object") setSiteConfig(config); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  const visibleServices = useMemo(() => services.filter((service) =>
    (service.title + " " + service.description + " " + service.category).toLowerCase().includes(search.trim().toLowerCase())
  ), [services, search]);

  const defaultNavItems: [string, string][] = [
    ["Business", "/business-solutions"], ["Ads", "/campaigns"], ["AI Tools", "/ai-studio"],
    ["Products", "/products"], ["Analytics", "/analytics"], ["Learning", "/learning"], ["Support", "/support"],
  ];
  const navItems: [string, string][] = siteConfig?.publicLinks
    ? siteConfig.publicLinks.filter((item) => item.visible).map((item) => [item.label, item.href])
    : defaultNavItems;

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fc] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-2xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">
          <Brand name={siteConfig?.siteTitle || "MISSION AGNI"} />
          <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
            {navItems.map(([label, href]) => <Link key={label} href={href} className="text-[12px] font-semibold text-slate-600 transition hover:text-blue-700">{label}</Link>)}
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/sign-in" className="hidden rounded-full px-4 py-2.5 text-[12px] font-bold text-slate-700 transition hover:bg-slate-100 sm:inline-flex">Log in</Link>
            <Link href="/sign-up" className="hidden rounded-full bg-slate-950 px-5 py-2.5 text-[12px] font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-blue-700 sm:inline-flex">Create account</Link>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-lg text-slate-800 xl:hidden">{menuOpen ? "×" : "☰"}</button>
          </div>
        </div>
        {menuOpen && <div className="border-t border-slate-200 bg-white px-5 py-4 xl:hidden"><nav className="grid grid-cols-2 gap-2">{navItems.map(([label, href]) => <Link key={label} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">{label}</Link>)}</nav><div className="mt-3 grid grid-cols-2 gap-2"><Link href="/sign-in" onClick={() => setMenuOpen(false)} className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-bold">Log in</Link><Link href="/sign-up" onClick={() => setMenuOpen(false)} className="rounded-xl bg-blue-700 px-4 py-3 text-center text-sm font-bold text-white">Create account</Link></div></div>}
      </header>

      <section className="relative isolate bg-[#07182f] text-white">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_78%_28%,rgba(37,99,235,.34),transparent_34%),radial-gradient(ellipse_at_20%_100%,rgba(14,165,233,.18),transparent_38%)]" />
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[58%] lg:block">
          <div className="absolute right-[9%] top-[9%] h-[470px] w-[470px] rounded-full border border-sky-300/10 bg-[radial-gradient(circle_at_35%_32%,rgba(56,189,248,.22),rgba(30,64,175,.08)_42%,transparent_68%)] shadow-[0_0_120px_rgba(37,99,235,.16)]" />
          <div className="absolute right-[15%] top-[16%] h-[390px] w-[390px] rounded-full border border-sky-200/20" />
          <div className="absolute right-[21%] top-[22%] h-[300px] w-[300px] rounded-full border border-blue-200/20" />
          <div className="absolute right-[31%] top-[38%] h-3 w-3 rounded-full bg-cyan-200 shadow-[0_0_32px_12px_rgba(34,211,238,.3)]" />
          <div className="absolute right-[20%] top-[25%] h-2 w-2 rounded-full bg-blue-200 shadow-[0_0_28px_10px_rgba(96,165,250,.35)]" />
        </div>
        <div className="mx-auto grid min-h-[570px] max-w-[1440px] items-center gap-12 px-5 py-20 sm:px-8 lg:min-h-[650px] lg:grid-cols-[1.08fr_.92fr] lg:px-12">
          <div className="max-w-[690px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/[.08] px-4 py-2 text-[10px] font-bold tracking-[.2em] text-sky-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> A CONNECTED DIGITAL ECOSYSTEM</div>
            <h1 className="mt-8 text-[clamp(3rem,6.4vw,5.8rem)] font-semibold leading-[.99] tracking-[-.065em]">{siteConfig?.banner || "One platform. Every possibility."}</h1>
            <p className="mt-7 max-w-[560px] text-[15px] leading-8 text-slate-300 sm:text-base">{siteConfig?.siteDescription || "Discover business solutions, campaign tools, AI experiences and learning resources—connected in one place to help you move from idea to action."}</p>
            <div className="mt-9 flex flex-wrap gap-3"><Link href="/hub" className="group inline-flex items-center rounded-full bg-sky-400 px-7 py-4 text-[12px] font-extrabold text-slate-950 shadow-xl shadow-sky-950/30 transition hover:-translate-y-0.5 hover:bg-sky-300">{siteConfig?.ctaText || "Explore all services"} <Arrow /></Link><Link href="/hub" className="group inline-flex items-center rounded-full border border-white/20 bg-white/[.06] px-7 py-4 text-[12px] font-bold text-white backdrop-blur transition hover:bg-white/10">Get your future ready <Arrow /></Link></div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-[10px] font-semibold tracking-wide text-slate-400"><span>01 / BUSINESS</span><span>02 / TECHNOLOGY</span><span>03 / LEARNING</span></div>
          </div>
          <div className="relative hidden min-h-[430px] lg:block">
            <div className="absolute right-4 top-12 w-[350px] rounded-[28px] border border-white/15 bg-white/[.07] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <div className="flex items-center justify-between"><span className="text-[10px] font-bold tracking-[.18em] text-sky-200">MISSION AGNI / HUB</span><span className="rounded-full bg-emerald-300/10 px-3 py-1 text-[9px] font-bold text-emerald-200">CONNECTED</span></div>
              <div className="mt-8 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"><span className="text-2xl text-sky-300">⌘</span><p className="mt-5 text-xs font-bold">Business tools</p><p className="mt-1 text-[10px] text-slate-400">Work smarter</p></div><div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"><span className="text-2xl text-violet-300">✳</span><p className="mt-5 text-xs font-bold">AI experiences</p><p className="mt-1 text-[10px] text-slate-400">Explore ideas</p></div><div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"><span className="text-2xl text-cyan-200">▥</span><p className="mt-5 text-xs font-bold">Analytics</p><p className="mt-1 text-[10px] text-slate-400">Find clarity</p></div><div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"><span className="text-2xl text-amber-200">✧</span><p className="mt-5 text-xs font-bold">Learning</p><p className="mt-1 text-[10px] text-slate-400">Grow skills</p></div></div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-sky-300/[.09] px-4 py-3"><span className="text-[10px] font-semibold text-slate-300">Your digital workspace</span><span className="text-[10px] font-bold text-sky-200">Explore ↗</span></div>
            </div>
            <div className="absolute bottom-6 left-0 rounded-2xl border border-white/15 bg-[#102b4b]/90 px-5 py-4 shadow-xl backdrop-blur"><p className="text-[9px] font-bold tracking-[.18em] text-slate-400">BUILT AROUND YOUR NEXT STEP</p><p className="mt-2 text-sm font-bold text-white">Learn. Build. Grow.</p></div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-5 py-7 sm:grid-cols-3 sm:px-8 lg:px-12">
          {[["01", "Discover", "Find the tools and services that fit your goals."], ["02", "Get started", "Create an account when you are ready to use a service."], ["03", "Move forward", "Bring your work and learning into one ecosystem."]].map(([number, title, detail]) => <div key={number} className="flex gap-4"><span className="pt-0.5 text-xs font-extrabold tracking-widest text-blue-600">{number}</span><div><h2 className="text-sm font-extrabold text-slate-900">{title}</h2><p className="mt-1.5 text-xs leading-5 text-slate-500">{detail}</p></div></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div><p className="text-[10px] font-extrabold tracking-[.22em] text-blue-700">THE MISSION AGNI ECOSYSTEM</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-slate-950 sm:text-4xl">Everything you need to move forward.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">Browse the platform and discover what is available today, what you can preview and what is coming next.</p></div>
          <Link href="/hub" className="group inline-flex shrink-0 items-center text-xs font-extrabold text-blue-700 hover:text-blue-900">View complete directory <Arrow /></Link>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-500"><span className="rounded-full bg-slate-100 px-3 py-2">12 service areas</span><span className="rounded-full bg-slate-100 px-3 py-2">One connected platform</span></div>
          <label className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:max-w-[300px]"><span className="text-slate-400">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search services" placeholder="Search services..." className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400" /></label>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleServices.map((service, index) => <article key={service.service_key} className="group relative flex min-h-[220px] flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white p-6 shadow-[0_5px_24px_rgba(15,23,42,.035)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_18px_48px_rgba(15,40,90,.09)]">
            <div className="flex items-center justify-between gap-3"><span className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">0{index + 1}</span><span className={"rounded-full px-3 py-1.5 text-[9px] font-bold " + (service.status === "active" ? "bg-emerald-50 text-emerald-700" : service.status === "preview" ? "bg-blue-50 text-blue-700" : service.status === "maintenance" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600")}>{statusLabel[service.status]}</span></div>
            <p className="mt-5 text-[9px] font-extrabold uppercase tracking-[.18em] text-blue-700">{service.category}</p><h3 className="mt-2 text-lg font-bold tracking-[-.025em] text-slate-950">{service.title}</h3><p className="mt-2 flex-1 text-xs leading-6 text-slate-500">{service.description}</p>
            <Link href={service.route || "/hub"} className="mt-5 inline-flex items-center text-[11px] font-extrabold text-slate-800 transition group-hover:text-blue-700">Explore service <Arrow /></Link>
            <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-8 h-28 w-28 rounded-full border border-blue-100 transition group-hover:scale-125" />
          </article>)}
        </div>
        {visibleServices.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No services match that search. Try another keyword.</p>}
      </section>

      <section className="bg-[#edf3fb]">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-12 lg:py-20">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-blue-700">GET YOUR FUTURE READY</p><h2 className="mt-3 max-w-xl text-3xl font-semibold leading-tight tracking-[-.045em] text-slate-950 sm:text-4xl">Your next opportunity starts with what you learn today.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">Explore learning paths, discover useful skills and take a practical next step—at your own pace.</p><Link href="/learning" className="group mt-7 inline-flex items-center rounded-full bg-slate-950 px-6 py-3.5 text-xs font-bold text-white transition hover:bg-blue-700">Explore Learning Discovery <Arrow /></Link></div>
          <div className="grid gap-3 sm:grid-cols-3">{[["01", "Explore", "Find a learning path that matches your interests."], ["02", "Build skills", "Learn through structured, practical resources."], ["03", "Keep growing", "Track your progress and take the next step."]].map(([number, title, detail]) => <div key={number} className="rounded-2xl border border-white bg-white p-5 shadow-sm"><span className="text-[10px] font-extrabold tracking-widest text-blue-600">{number}</span><h3 className="mt-7 text-sm font-extrabold text-slate-900">{title}</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">{detail}</p></div>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-extrabold tracking-[.2em] text-blue-700">START LEARNING</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-slate-950">Popular learning paths.</h2><p className="mt-2 text-sm text-slate-500">A starting point for skills that help turn ideas into action.</p></div><Link href="/learning" className="group text-xs font-extrabold text-blue-700">Explore all learning <Arrow /></Link></div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">{tracks.map((track) => <article key={track.id} className="rounded-[20px] border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-lg"><div className="flex items-center justify-between"><span className="text-[9px] font-extrabold uppercase tracking-[.16em] text-blue-700">{track.category}</span><span className="text-[10px] text-slate-400">{track.duration}</span></div><h3 className="mt-5 text-lg font-bold text-slate-950">{track.name}</h3><p className="mt-2 min-h-[48px] text-xs leading-6 text-slate-500">{track.description}</p><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-[10px] font-semibold text-slate-500">{track.level}</span><Link href={`/learning/${encodeURIComponent(track.slug || track.id)}`} className="text-[10px] font-extrabold text-blue-700">View path ↗</Link></div></article>)}</div>
        <p className="mt-4 text-center text-[10px] text-slate-400">{catalogueMode === "live" ? "Showing published learning paths" : catalogueMode === "sample" ? "Preview examples · full catalogue available in Learning Discovery" : "Loading learning paths…"}</p>
      </section>

      <section className="px-5 pb-16 sm:px-8 lg:px-12 lg:pb-20">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-7 rounded-[28px] bg-[#081b35] px-7 py-10 text-white sm:px-10 lg:flex-row lg:items-center lg:px-14 lg:py-12">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-sky-300">YOUR WORKSPACE STARTS HERE</p><h2 className="mt-3 text-2xl font-semibold tracking-[-.04em] sm:text-3xl">Ready to explore Mission Agni?</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Browse freely. Create an account when you are ready to use a service and make the platform your own.</p></div>
          <Link href="/hub" className="group inline-flex shrink-0 items-center rounded-full bg-sky-400 px-7 py-4 text-xs font-extrabold text-slate-950 transition hover:bg-sky-300">Explore the platform <Arrow /></Link>
        </div>
      </section>

      <footer className="bg-[#06152a] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12">
          <div><Brand light /><p className="mt-5 max-w-xs text-xs leading-6 text-slate-400">A connected digital ecosystem for business, technology and learning.</p></div>
          <div><h2 className="text-[10px] font-extrabold tracking-[.18em] text-slate-300">EXPLORE</h2><div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-400"><Link href="/hub" className="hover:text-white">All Services</Link><Link href="/campaigns" className="hover:text-white">Ads</Link><Link href="/products" className="hover:text-white">Products</Link><Link href="/analytics" className="hover:text-white">Analytics</Link><Link href="/learning" className="hover:text-white">Learning</Link><Link href="/ai-assistant" className="hover:text-white">AI Assistant</Link></div></div>
          <div><h2 className="text-[10px] font-extrabold tracking-[.18em] text-slate-300">ACCOUNT & SUPPORT</h2><div className="mt-4 grid gap-3 text-xs text-slate-400"><Link href="/sign-in" className="hover:text-white">Log in</Link><Link href="/sign-up" className="hover:text-white">Create account</Link><Link href="/support" className="hover:text-white">Help & Support</Link></div></div>
        </div>
        <div className="border-t border-white/10"><div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-5 py-5 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"><span>© 2026 Mission Agni. All rights reserved.</span><span>Founder: Vikas Kumar</span></div></div>
      </footer>
    </main>
  );
}
