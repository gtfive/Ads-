"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const products = [
  { number: "01", name: "Learning Discovery", category: "LEARN & GROW", description: "Build real-world skills with guided learning paths, practical projects and a clear next step at every stage.", href: "/learning", features: ["Guided learning paths", "Skill tracks", "Practical projects", "Skill evidence"], icon: "✳", accent: "from-violet-500/25 via-indigo-500/10 to-transparent", iconClass: "bg-violet-400/10 text-violet-200 ring-violet-300/20" },
  { number: "02", name: "Ads Campaign Management", category: "PLAN & SCALE", description: "Bring campaign planning, performance insights and marketing workflows into one focused workspace.", href: "/ads", features: ["Campaign workspace", "Ad accounts", "Analytics & reports", "Team workspace"], icon: "↗", accent: "from-emerald-500/20 via-teal-500/10 to-transparent", iconClass: "bg-emerald-400/10 text-emerald-200 ring-emerald-300/20" },
];

const pillars = [
  { number: "01", title: "One clear experience", description: "A consistent, considered interface across the Mission Agni ecosystem." },
  { number: "02", title: "Purpose-built products", description: "Each workspace has its own focus, tools and product roadmap." },
  { number: "03", title: "Built to grow", description: "A modular foundation designed to evolve as real user needs become clear." },
];

function Arrow({ className = "" }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}><path d="M4 10h11M10 5l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const filtered = useMemo(() => products.filter((p) => (p.name + " " + p.description + " " + p.category).toLowerCase().includes(query.toLowerCase())), [query]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#080b14] text-white selection:bg-violet-300/30 selection:text-white">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 opacity-80" style={{ backgroundImage: "radial-gradient(ellipse at 14% 0%, rgba(124,93,255,.20), transparent 34%), radial-gradient(ellipse at 92% 16%, rgba(16,185,129,.13), transparent 30%), linear-gradient(rgba(255,255,255,.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.022) 1px, transparent 1px)", backgroundSize: "auto,auto,52px 52px,52px 52px" }} />
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="flex h-[76px] items-center justify-between border-b border-white/[.09]">
          <Link href="/" aria-label="Mission Agni home" className="flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[14px] bg-gradient-to-br from-violet-500 via-indigo-500 to-emerald-400 text-lg font-black shadow-lg shadow-violet-950/40">A<span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-white" /></span>
            <span className="text-[13px] font-extrabold tracking-[.19em]">MISSION AGNI<span className="text-emerald-300">.</span><span className="ml-2 hidden text-[9px] font-semibold tracking-[.22em] text-slate-500 sm:inline">DIGITAL ECOSYSTEM</span></span>
          </Link>
          <nav className="hidden items-center gap-8 text-[13px] font-medium text-slate-400 md:flex">
            <a href="#products" className="transition hover:text-white">Products</a><a href="#approach" className="transition hover:text-white">Our approach</a><a href="#about" className="transition hover:text-white">About</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/learning" className="hidden rounded-full border border-white/15 px-4 py-2.5 text-[11px] font-bold text-white transition hover:border-emerald-300/50 hover:bg-white/[.06] sm:inline-flex">Explore workspace <Arrow className="ml-2 h-4 w-4" /></Link>
            <button type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-300 md:hidden">{menuOpen ? "×" : "☰"}</button>
          </div>
        </header>
        {menuOpen && <nav className="grid gap-1 border-b border-white/10 py-3 text-sm text-slate-300 md:hidden"><a onClick={() => setMenuOpen(false)} href="#products" className="rounded-lg px-3 py-3 hover:bg-white/5">Products</a><a onClick={() => setMenuOpen(false)} href="#approach" className="rounded-lg px-3 py-3 hover:bg-white/5">Our approach</a><a onClick={() => setMenuOpen(false)} href="#about" className="rounded-lg px-3 py-3 hover:bg-white/5">About</a></nav>}

        <section className="grid gap-14 pb-20 pt-16 sm:pt-20 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:gap-10 lg:pb-28 lg:pt-24">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[.07] px-3.5 py-2 text-[9px] font-extrabold tracking-[.2em] text-emerald-200 sm:text-[10px]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,.8)]" /> A NEW WAY TO WORK, LEARN & BUILD <span className="text-white/30">·</span> <span className="text-amber-200/80">PREVIEW</span></div>
            <h1 className="max-w-3xl text-[clamp(3.2rem,7vw,6.25rem)] font-semibold leading-[.99] tracking-[-.065em]">Make room for<br /><span className="bg-gradient-to-r from-violet-300 via-sky-200 to-emerald-200 bg-clip-text text-transparent">what’s next.</span></h1>
            <p className="mt-7 max-w-[550px] text-[15px] leading-7 text-slate-400 sm:text-base sm:leading-8">Mission Agni brings focused digital products together—helping people develop skills, teams work smarter and ideas move forward.</p>
            <div className="mt-9 flex flex-wrap gap-3"><a href="#products" className="inline-flex items-center rounded-xl bg-white px-5 py-3.5 text-[13px] font-bold text-[#0b1020] shadow-lg shadow-white/5 transition hover:-translate-y-0.5 hover:bg-emerald-100">Explore our products <Arrow className="ml-3 h-4 w-4" /></a><a href="#approach" className="inline-flex items-center rounded-xl border border-white/15 px-5 py-3.5 text-[13px] font-semibold text-slate-200 transition hover:border-white/30 hover:bg-white/[.04]">Discover Mission Agni</a></div>
            <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-[9px] font-bold tracking-[.16em] text-slate-500 sm:text-[10px]"><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-violet-300" /> PURPOSE-LED PRODUCTS</span><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-sky-300" /> THOUGHTFUL DESIGN</span><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> BUILT TO EVOLVE</span></div>
          </div>

          <div className="relative mx-auto w-full max-w-[540px] lg:ml-auto">
            <div aria-hidden="true" className="absolute -inset-10 rounded-full bg-violet-500/[.12] blur-[70px]" />
            <div className="absolute -right-3 -top-5 h-24 w-24 rounded-full border border-emerald-300/10 sm:-right-8 sm:-top-8 sm:h-32 sm:w-32" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/[.12] bg-[#101625]/95 p-5 shadow-[0_30px_100px_rgba(0,0,0,.45)] backdrop-blur-xl sm:rounded-[32px] sm:p-7">
              <div className="flex items-start justify-between border-b border-white/10 pb-5"><div><p className="text-[9px] font-extrabold tracking-[.22em] text-slate-500">THE MISSION AGNI EXPERIENCE</p><h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">One home. Clear possibilities.</h2></div><span className="rounded-full border border-amber-300/20 bg-amber-300/[.08] px-2.5 py-1.5 text-[8px] font-extrabold tracking-[.13em] text-amber-200">DEMO</span></div>
              <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/[.07] bg-white/[.035] p-4"><p className="text-[10px] text-slate-500">Product workspaces</p><p className="mt-2 text-3xl font-semibold tracking-tight">02</p><p className="mt-1 text-[9px] font-semibold text-violet-200">Independent products</p></div><div className="rounded-2xl border border-white/[.07] bg-white/[.035] p-4"><p className="text-[10px] text-slate-500">Design principle</p><p className="mt-2 text-2xl font-semibold tracking-tight">Clarity</p><p className="mt-1 text-[9px] font-semibold text-emerald-200">Human-first experience</p></div></div>
              <div className="mt-5 space-y-3">{products.map((p) => <Link key={p.number} href={p.href} className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/[.09] bg-white/[.025] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[.055]"><span className={`absolute inset-0 bg-gradient-to-r ${p.accent} opacity-70`} /><span className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-xl ring-1 ${p.iconClass}`}>{p.icon}</span><span className="relative min-w-0 flex-1"><span className="block text-[9px] font-extrabold tracking-[.16em] text-slate-500">{p.category}</span><span className="mt-1 block text-[13px] font-bold text-white sm:text-sm">{p.name}</span></span><span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 transition group-hover:border-emerald-300/30 group-hover:text-emerald-200"><Arrow className="h-4 w-4" /></span></Link>)}</div>
              <div className="mt-5 flex items-center justify-between border-t border-white/[.08] pt-4"><span className="text-[9px] text-slate-500">A growing digital ecosystem</span><span className="text-[9px] font-bold tracking-[.13em] text-emerald-200">EXPLORE ↗</span></div>
            </div>
            <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-white/10 bg-[#151d2d] px-4 py-3 shadow-xl sm:block"><p className="text-[8px] font-bold tracking-[.16em] text-slate-500">OUR NORTH STAR</p><p className="mt-1 text-xs font-semibold text-slate-200">Useful technology. Real progress.</p></div>
          </div>
        </section>

        <section id="products" className="scroll-mt-8 border-t border-white/[.09] py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="text-[9px] font-extrabold tracking-[.22em] text-emerald-200">EXPLORE THE ECOSYSTEM</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Explore every workspace.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">Browse the products and the tools available inside each workspace. Select a product to open its dedicated experience.</p></div><label className="block w-full sm:max-w-[280px]"><span className="sr-only">Search products</span><span className="relative block"><span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a product..." className="w-full rounded-xl border border-white/10 bg-white/[.035] py-3.5 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-300/50 focus:bg-white/[.055]" /></span></label></div>
          <div className="mt-8 grid gap-5 lg:grid-cols-2">{filtered.map((p) => <article key={p.number} className="group relative overflow-hidden rounded-[26px] border border-white/[.1] bg-[#101625]/80 p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20 sm:p-8"><div aria-hidden="true" className={`absolute -right-12 -top-16 h-56 w-56 rounded-full bg-gradient-to-br ${p.accent} blur-2xl transition group-hover:scale-125`} /><div className="relative flex items-center justify-between"><span className="text-[10px] font-extrabold tracking-[.18em] text-slate-500">{p.number} / WORKSPACE</span><span className="rounded-full border border-white/10 px-3 py-1.5 text-[8px] font-extrabold tracking-[.15em] text-slate-400">{p.category}</span></div><div className={`relative mt-9 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ring-1 ${p.iconClass}`}>{p.icon}</div><h3 className="relative mt-6 text-2xl font-semibold tracking-tight">{p.name}</h3><p className="relative mt-3 max-w-md text-[13px] leading-6 text-slate-400">{p.description}</p><div className="relative mt-5 flex flex-wrap gap-2">{p.features.map((feature) => <span key={feature} className="rounded-lg border border-white/[.09] bg-white/[.035] px-2.5 py-1.5 text-[10px] font-medium text-slate-300">{feature}</span>)}</div><Link href={p.href} className="relative mt-8 inline-flex items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-xs font-bold text-white transition group-hover:border-emerald-300/30 group-hover:bg-emerald-300/[.07]">Open product <Arrow className="h-4 w-4 text-emerald-200" /></Link></article>)}</div>
          {filtered.length === 0 && <p className="mt-8 rounded-2xl border border-white/10 p-8 text-center text-sm text-slate-400">No matching workspace. Try another search.</p>}
        </section>

        <section id="approach" className="border-t border-white/[.09] py-16 sm:py-20"><div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><p className="text-[9px] font-extrabold tracking-[.22em] text-violet-200">THE WAY WE BUILD</p><h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-4xl">Ambitious by vision.<br />Practical by design.</h2><p className="mt-4 max-w-md text-sm leading-7 text-slate-400">We believe great technology should feel clear, useful and dependable. Mission Agni is being built step by step, with the user experience at the centre.</p></div><div className="grid gap-3 sm:grid-cols-3">{pillars.map((item) => <div key={item.number} className="rounded-2xl border border-white/[.09] bg-white/[.025] p-5"><span className="text-[10px] font-extrabold tracking-[.15em] text-emerald-200">{item.number}</span><h3 className="mt-7 text-sm font-bold">{item.title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{item.description}</p></div>)}</div></div></section>

        <section className="pb-16 sm:pb-20"><div className="relative overflow-hidden rounded-[28px] border border-violet-300/15 bg-gradient-to-br from-[#17162b] via-[#111827] to-[#0c1c1b] px-6 py-9 sm:px-10 sm:py-12"><div aria-hidden="true" className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-violet-500/15 blur-3xl" /><div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-center"><div><p className="text-[9px] font-extrabold tracking-[.2em] text-emerald-200">YOUR NEXT STEP STARTS HERE</p><h2 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">Find the workspace that moves you forward.</h2><p className="mt-3 text-sm text-slate-400">Explore what’s taking shape inside Mission Agni.</p></div><a href="#products" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-5 py-3.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-100">Explore workspaces <Arrow className="ml-3 h-4 w-4" /></a></div></div></section>

        <footer id="about" className="flex flex-col justify-between gap-4 border-t border-white/[.09] py-8 text-[10px] text-slate-500 sm:flex-row sm:items-center"><div><span className="font-extrabold tracking-[.16em] text-slate-300">MISSION AGNI.</span><span className="ml-3">© 2026 · Global Digital Ecosystem</span></div><div className="flex flex-wrap items-center gap-x-5 gap-y-2"><span>Frontend preview</span><span>Sample content only</span><span>Backend not connected</span></div></footer>
      </div>
    </main>
  );
}
