"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type HubService = { service_key: string; title: string; description: string; category: string; route: string; status: "active" | "preview" | "planned" | "maintenance" };

type Track = {
  id: string;
  slug?: string;
  name: string;
  category: string;
  level: string;
  duration: string;
  description: string;
};

const sampleTracks: Track[] = [
  { id: "digital-marketing", name: "Digital Marketing", category: "Business", level: "Beginner", duration: "6 modules", description: "Learn SEO, social media, content strategy and campaign measurement." },
  { id: "web-development", name: "Web Development", category: "Technology", level: "Beginner", duration: "8 modules", description: "Turn your ideas into real websites with modern web fundamentals." },
  { id: "data-literacy", name: "Data Analytics", category: "Technology", level: "Intermediate", duration: "7 modules", description: "Explore data, build dashboards and make confident decisions." },
  { id: "ai-foundations", name: "AI & Machine Learning", category: "Artificial Intelligence", level: "Beginner", duration: "10 modules", description: "Understand AI concepts and build practical intelligent workflows." },
  { id: "digital-design", name: "Digital Design", category: "Creative", level: "Intermediate", duration: "6 modules", description: "Create clear, engaging digital experiences and visual systems." },
  { id: "project-management", name: "Project Management", category: "Business", level: "Intermediate", duration: "5 modules", description: "Plan work, align teams and deliver projects with confidence." },
];

const courseImages = [
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85",
];

const features = [
  { icon: "▣", title: "Expert-led courses", detail: "Learn from industry resources" },
  { icon: "◉", title: "Interactive learning", detail: "Hands-on, practical skills" },
  { icon: "✧", title: "AI-powered assistant", detail: "Your personal learning copilot" },
  { icon: "▤", title: "Track your progress", detail: "Stay focused on your goals" },
];

function Brand() {
  return <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Mission Agni home"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-lg font-black text-white shadow-lg shadow-blue-900/20">✦</span><span className="text-[15px] font-extrabold tracking-tight text-slate-900">Mission Agni</span></Link>;
}

export default function Home() {
  const [tracks, setTracks] = useState<Track[]>(sampleTracks);
  const [services, setServices] = useState<HubService[]>([]);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("All");
  const [catalogueMode, setCatalogueMode] = useState<"loading" | "live" | "sample">("loading");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/hub/services", { cache: "no-store" }).then(async (response) => {
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error("Service directory unavailable");
      if (active) setServices(Array.isArray(payload.services) ? payload.services : []);
    }).catch(() => { if (active) setServices([]); });
    fetch("/api/v1/learning/tracks", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error("Catalogue unavailable");
        const data = payload?.data ?? payload;
        const rows = Array.isArray(data) ? data : data?.tracks ?? [];
        if (!active) return;
        if (rows.length) {
          setTracks(rows.map((item: Record<string, unknown>, index: number) => ({
            id: String(item.id ?? item.slug ?? index),
            slug: String(item.slug ?? item.id ?? ""),
            name: String(item.title ?? item.name ?? "Learning path"),
            category: String(item.category ?? "Learning"),
            level: String(item.level ?? "Beginner"),
            duration: item.modulesCount ? String(item.modulesCount) + " modules" : "Self-paced",
            description: String(item.description ?? "Build practical skills through structured learning."),
          })));
          setCatalogueMode("live");
        } else {
          setTracks(sampleTracks);
          setCatalogueMode("sample");
        }
      })
      .catch(() => { if (active) { setTracks(sampleTracks); setCatalogueMode("sample"); } });
    return () => { active = false; };
  }, []);

  const visibleTracks = useMemo(() => tracks.filter((track) => {
    const matchesQuery = (track.name + " " + track.category + " " + track.description).toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (level === "All" || track.level.toLowerCase() === level.toLowerCase());
  }), [tracks, query, level]);

  return (
    <main className="min-h-screen bg-[#f6f9ff] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[70px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <Brand />
          <nav className="hidden items-center gap-7 text-[12px] font-semibold text-slate-600 lg:flex">
            <Link href="/business-solutions" className="text-blue-700">Business</Link><Link href="/hub" className="hover:text-blue-700">All Services</Link><Link href="/products" className="hover:text-blue-700">Products</Link><Link href="/ai-assistant" className="hover:text-blue-700">AI Assistant</Link><Link href="/analytics" className="hover:text-blue-700">Analytics</Link><Link href="/learning" className="hover:text-blue-700">Courses</Link><Link href="/support" className="hover:text-blue-700">Help & Support</Link>
          </nav>
          <div className="flex items-center gap-2">
            <label className="hidden w-44 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2.5 xl:flex"><span className="text-slate-400">⌕</span><input aria-label="Search services" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services..." className="min-w-0 w-full bg-transparent text-[11px] outline-none placeholder:text-slate-400" /></label>
            <Link href="/sign-in" className="hidden rounded-full border border-slate-300 px-4 py-2.5 text-[11px] font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700 sm:inline-flex">Sign in</Link>
            <Link href="/sign-up" className="hidden rounded-full bg-blue-600 px-4 py-2.5 text-[11px] font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 sm:inline-flex">Sign up</Link>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="home-mobile-menu" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-lg font-bold text-slate-700 shadow-sm hover:border-blue-300 hover:text-blue-700 lg:hidden">{menuOpen ? "×" : "☰"}</button>
          </div>
        </div>
        {menuOpen && <nav id="home-mobile-menu" aria-label="Main navigation" className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Business", "/business-solutions"], ["All Services", "/hub"], ["Products", "/products"], ["Learning Discovery", "/learning"],
              ["Career Discovery", "/career-discovery"], ["AI Assistant", "/ai-assistant"],
              ["AI Studio", "/ai-studio"], ["Marketing Analytics", "/analytics"],
              ["Find Now", "/hub"], ["Pricing", "/pricing"], ["Help & Support", "/support"],
            ].map(([label, href]) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50">{label}</Link>)}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/sign-in" onClick={() => setMenuOpen(false)} className="rounded-xl border border-slate-200 px-4 py-3 text-center text-xs font-bold text-slate-700">Sign in</Link>
            <Link href="/sign-up" onClick={() => setMenuOpen(false)} className="rounded-xl bg-blue-700 px-4 py-3 text-center text-xs font-bold text-white">Create account</Link>
          </div>
        </nav>}
      </header>

      <section className="relative isolate min-h-[470px] overflow-hidden bg-[#071b34] sm:min-h-[520px] lg:min-h-[590px]">
        <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=2400&q=90')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172f]/95 via-[#06172f]/70 to-[#06172f]/15" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06172f]/65 via-transparent to-[#06172f]/10" />
        <div className="mx-auto flex min-h-[470px] max-w-[1440px] items-center px-5 py-16 sm:min-h-[520px] sm:px-10 lg:min-h-[590px] lg:px-16">
          <div className="max-w-[660px] text-white">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[10px] font-bold tracking-[.16em] text-sky-100 backdrop-blur">✦ LEARN · BUILD · GROW</span>
            <h1 className="mt-7 text-[clamp(2.65rem,6vw,5.35rem)] font-extrabold leading-[1.03] tracking-[-.055em]">Learn Today.<br />Build Tomorrow.<br /><span className="text-sky-400">With Mission Agni.</span></h1>
            <p className="mt-6 max-w-[530px] text-sm leading-7 text-slate-200 sm:text-base sm:leading-8">Explore business tools, AI services, digital solutions and learning resources—all in one place to help you build your future.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/business-solutions" className="rounded-full bg-orange-400 px-7 py-3.5 text-xs font-extrabold text-slate-950 shadow-xl shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-300">Business <span className="ml-2">↗</span></Link><Link href="/hub" className="rounded-full border border-sky-300/70 bg-sky-400/15 px-7 py-3.5 text-xs font-extrabold text-sky-100 shadow-lg shadow-sky-950/20 backdrop-blur transition hover:bg-sky-400/25">Get Your Future Ready <span className="ml-2">✦</span></Link></div>
            <div className="mt-9 flex items-center gap-3 text-[10px] font-semibold text-slate-300"><span className="flex -space-x-2"><span className="h-7 w-7 rounded-full border-2 border-slate-800 bg-sky-300" /><span className="h-7 w-7 rounded-full border-2 border-slate-800 bg-indigo-300" /><span className="h-7 w-7 rounded-full border-2 border-slate-800 bg-emerald-300" /></span><span>Business tools. AI services. Learning and growth in one place.</span></div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-5 px-5 py-7 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 lg:px-12">
          {features.map((feature) => <div key={feature.title} className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-xl text-blue-700">{feature.icon}</span><span><span className="block text-xs font-bold text-slate-900">{feature.title}</span><span className="mt-1 block text-[10px] text-slate-500">{feature.detail}</span></span></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pt-12 sm:px-10 lg:px-12 lg:pt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-extrabold tracking-[.18em] text-orange-700">ONE PLACE. MANY POSSIBILITIES.</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Explore Mission Agni Services</h2><p className="mt-2 text-sm text-slate-500">Business, advertising, AI, productivity, support and learning services.</p></div><Link href="/hub" className="text-xs font-bold text-blue-700 hover:text-blue-900">View all services →</Link></div>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {[{label:"All Services",href:"/hub"},{label:"Ads",href:"/campaigns"},{label:"Business Solutions",href:"/business-solutions"},{label:"Find Now",href:"/hub"}].map((item) => <Link key={item.label} href={item.href} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-[10px] font-bold text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700">{item.label}</Link>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.filter((service) => !query.trim() || `${service.title} ${service.description} ${service.category}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 12).map((service) => <article key={service.service_key} className="flex min-h-[190px] flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,35,70,.045)] transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-center justify-between gap-2"><span className="rounded-full bg-blue-50 px-3 py-1 text-[9px] font-extrabold uppercase tracking-wide text-blue-700">{service.category}</span><span className="text-[9px] font-bold text-slate-400">{service.status === "active" ? "Available" : service.status === "preview" ? "Preview" : service.status === "maintenance" ? "Maintenance" : "Coming soon"}</span></div>
            <h3 className="mt-4 text-base font-extrabold text-slate-900">{service.title}</h3><p className="mt-2 flex-1 text-[11px] leading-5 text-slate-500">{service.description}</p>
            <Link href={service.route || "/hub"} className="mt-4 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-[10px] font-extrabold text-white hover:bg-blue-700">Explore service <span className="ml-2">→</span></Link>
          </article>)}
        </div>
        {services.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="text-sm font-bold text-slate-700">Explore the Mission Agni service directory</p><p className="mt-2 text-xs text-slate-500">The complete service catalogue is available in the Hub.</p><Link href="/hub" className="mt-4 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white">Open All Services</Link></div>}
      </section>

      <section className="bg-[#edf4ff]">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-12 sm:px-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:px-12 lg:py-16">
          <div><p className="text-[10px] font-extrabold tracking-[.18em] text-blue-700">LEARN WITH CONFIDENCE</p><h2 className="mt-3 max-w-lg text-3xl font-extrabold leading-tight tracking-tight text-slate-900">A clearer path from curiosity to capability.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">Explore structured learning, practice useful skills and keep your progress in one place. Courses are available here after the full service directory.</p><Link href="/learning" className="mt-6 inline-flex rounded-full bg-blue-700 px-6 py-3 text-xs font-bold text-white hover:bg-blue-800">Explore Learning Discovery →</Link></div>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-2xl text-blue-600">✧</span><h3 className="mt-3 text-sm font-extrabold">Practical by design</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">Learn concepts through useful examples and projects.</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-2xl text-blue-600">◉</span><h3 className="mt-3 text-sm font-extrabold">Your pace, your path</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">Build a routine that works with your schedule.</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-2xl text-blue-600">▤</span><h3 className="mt-3 text-sm font-extrabold">Visible progress</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">Keep track of lessons and completed milestones.</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><span className="text-2xl text-blue-600">⌘</span><h3 className="mt-3 text-sm font-extrabold">Connected learning</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">Bring your learning activity into one workspace.</p></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-10 lg:px-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-extrabold tracking-[.18em] text-orange-700">ONE PLACE. MANY POSSIBILITIES.</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Courses & Learning Paths</h2><p className="mt-2 text-sm text-slate-500">Build practical skills with structured learning paths.</p></div><Link href="/learning" className="text-xs font-bold text-blue-700 hover:text-blue-900">Explore all courses →</Link></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleTracks.slice(0, 6).map((track, index) => <article key={track.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,35,70,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,35,70,.11)]">
            <div className="relative h-[150px] overflow-hidden bg-slate-100"><div className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105" style={{ backgroundImage: `url("${courseImages[index % courseImages.length]}")` }} /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" /><span className="absolute bottom-3 left-4 rounded-full border border-white/25 bg-slate-950/45 px-3 py-1 text-[9px] font-bold text-white backdrop-blur">{track.category}</span></div>
            <div className="p-5"><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-semibold text-blue-700">{track.level}</span><span className="text-[10px] text-slate-400">{track.duration}</span></div><h3 className="mt-2 text-[15px] font-extrabold tracking-tight text-slate-900">{track.name}</h3><p className="mt-2 min-h-[42px] text-[11px] leading-5 text-slate-500">{track.description}</p><Link href={`/learning/${encodeURIComponent(track.slug || track.id)}`} className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-blue-600 py-2.5 text-[10px] font-extrabold text-white transition hover:bg-blue-700">Explore Path <span className="ml-2">→</span></Link></div>
          </article>)}
        </div>
        {visibleTracks.length === 0 && <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No paths match your search. Try a different keyword or level.</p>}
        <p className="mt-5 text-center text-[10px] text-slate-400">{catalogueMode === "live" ? "Showing published learning paths" : catalogueMode === "sample" ? "Preview catalogue · sample learning paths shown until the catalogue is connected" : "Loading learning paths…"}</p>
      </section>

      <footer id="about" className="bg-[#071b34] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-5 py-10 sm:px-10 lg:flex-row lg:items-center lg:px-12">
          <div><Brand /><p className="mt-3 text-xs text-slate-400">Learn · Build · Grow</p><p className="mt-4 text-[10px] text-slate-500">© 2026 Mission Agni. All rights reserved.</p></div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-3 text-[11px] text-slate-300 sm:grid-cols-3"><Link href="/products" className="hover:text-sky-300">Products</Link><Link href="/learning" className="hover:text-sky-300">Learning Discovery</Link><Link href="/ai-assistant" className="hover:text-sky-300">AI Assistant</Link><Link href="/analytics" className="hover:text-sky-300">Analytics</Link><Link href="/sign-in" className="hover:text-sky-300">Sign in</Link><Link href="/sign-up" className="hover:text-sky-300">Create account</Link><Link href="/support" className="hover:text-sky-300">Help & support</Link></div>
          <div className="text-[11px] text-slate-400"><p className="font-bold text-white">Mission Agni</p><p className="mt-1">Your future. Our mission.</p><p className="mt-3">Founder: Vikas Kumar</p></div>
        </div>
      </footer>
    </main>
  );
}
