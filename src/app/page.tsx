"use client";

import Link from "next/link";
import { useState } from "react";

const products = [
  { number: "01", name: "Learning Discovery", type: "Learning & growth", description: "Discover structured learning paths, practical projects, skill assessments and guided progress.", href: "/learning", tag: "BUILD SKILLS", icon: "✳" },
  { number: "02", name: "Ads Campaign Management", type: "Marketing operations", description: "Plan campaigns, organize ad accounts, review performance and prepare reports in one workspace.", href: "/ads", tag: "GROW BUSINESS", icon: "↗" },
];
const capabilities = [
  ["Research & intelligence", "Market signals, structured research and decision support."],
  ["Analytics workspace", "Bring product insights into a clear, reviewable workspace."],
  ["AI tools ecosystem", "A connected home for focused AI-powered workflows."],
];

export default function Home() {
  const [query, setQuery] = useState("");
  const filtered = products.filter((p) => (p.name + " " + p.description).toLowerCase().includes(query.toLowerCase()));
  return <main className="min-h-screen overflow-hidden bg-[#090d18] text-white">
    <div className="pointer-events-none fixed inset-0 opacity-70" style={{backgroundImage:"radial-gradient(ellipse at 12% 5%, rgba(91,75,190,.25), transparent 34%), radial-gradient(ellipse at 88% 18%, rgba(16,185,129,.14), transparent 30%), linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px)",backgroundSize:"auto,auto,48px 48px,48px 48px"}} />
    <div className="relative mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
      <header className="flex h-[82px] items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-emerald-400 text-lg font-black">A</span><span className="text-sm font-bold tracking-[.16em]">MISSION AGNI<span className="text-emerald-400">.</span></span></Link>
        <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex"><a href="#products" className="hover:text-white">Products</a><a href="#ecosystem" className="hover:text-white">Ecosystem</a><a href="#about" className="hover:text-white">About</a></nav>
        <Link href="/learning" className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold hover:border-emerald-300 hover:bg-white/5">Explore workspace ↗</Link>
      </header>
      <section className="grid gap-12 pb-20 pt-16 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:pt-24">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-[10px] font-bold tracking-[.2em] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> GLOBAL DIGITAL ECOSYSTEM <span className="text-white/35">/ PREVIEW</span></div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.06] tracking-[-.055em] sm:text-6xl lg:text-[76px]">Build what’s next.<br/><span className="bg-gradient-to-r from-violet-300 via-sky-200 to-emerald-300 bg-clip-text text-transparent">One connected</span><br/>digital world.</h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-slate-400">A growing ecosystem of independent digital products—designed to help people learn, teams operate and businesses move forward.</p>
          <div className="mt-9 flex flex-wrap gap-3"><a href="#products" className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-100">Explore products <span className="ml-2">↘</span></a><a href="#ecosystem" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/5">See the ecosystem</a></div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-[11px] font-medium uppercase tracking-[.14em] text-slate-500"><span>Independent products</span><span>Shared experience</span><span>Human-led decisions</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[510px]"><div className="absolute -inset-8 rounded-full bg-violet-500/10 blur-3xl"/><div className="relative rounded-[28px] border border-white/10 bg-[#111827]/90 p-5 shadow-2xl shadow-black/40 sm:p-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="text-[10px] font-bold tracking-[.18em] text-slate-500">YOUR DIGITAL HQ</p><p className="mt-1 text-lg font-semibold">Studio overview</p></div><span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold text-amber-200">DEMO PREVIEW</span></div>
          <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/[.045] p-4"><p className="text-xs text-slate-400">Products in preview</p><p className="mt-2 text-3xl font-semibold">02</p><p className="mt-1 text-[10px] text-emerald-300">Independent modules</p></div><div className="rounded-2xl bg-white/[.045] p-4"><p className="text-xs text-slate-400">Shared workspace</p><p className="mt-2 text-3xl font-semibold">01</p><p className="mt-1 text-[10px] text-sky-300">Unified navigation</p></div></div>
          <div className="mt-4 space-y-3">{products.map((p)=><Link key={p.number} href={p.href} className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[.025] p-4 hover:border-emerald-300/40 hover:bg-white/[.06]"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-xl">{p.icon}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{p.name}</span><span className="mt-1 block text-xs text-slate-500">{p.type}</span></span><span className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-emerald-300">↗</span></Link>)}</div>
          <p className="mt-5 text-center text-[10px] text-slate-600">Sample interface · No live accounts or campaign actions connected</p>
        </div></div>
      </section>
      <section id="products" className="scroll-mt-8 border-t border-white/10 py-16"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold tracking-[.2em] text-emerald-300">PRODUCT UNIVERSE</p><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Two products. One portal.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">Each product keeps its own purpose, workflows and future backend boundary.</p></div><label className="block w-full sm:max-w-[260px]"><span className="sr-only">Search products</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products..." className="w-full rounded-xl border border-white/15 bg-white/[.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/50"/></label></div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">{filtered.map(p=><article key={p.number} className="group relative overflow-hidden rounded-[26px] border border-white/10 bg-gradient-to-br from-white/[.07] to-white/[.02] p-6 sm:p-8"><div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-violet-400/10 blur-3xl"/><div className="relative flex items-center justify-between"><span className="text-xs font-bold tracking-[.18em] text-slate-500">{p.number} / PRODUCT</span><span className="rounded-full border border-white/10 px-3 py-1 text-[9px] font-bold tracking-[.15em] text-slate-400">{p.tag}</span></div><div className="relative mt-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-3xl">{p.icon}</div><p className="relative mt-6 text-xs text-slate-500">{p.type}</p><h3 className="relative mt-2 text-2xl font-semibold">{p.name}</h3><p className="relative mt-3 max-w-md text-sm leading-6 text-slate-400">{p.description}</p><Link href={p.href} className="relative mt-8 inline-flex items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold group-hover:border-emerald-300/40 group-hover:bg-emerald-300/10">Open product <span className="text-emerald-300">↗</span></Link></article>)}</div>
        {filtered.length===0&&<p className="mt-8 rounded-2xl border border-white/10 p-8 text-center text-sm text-slate-400">No matching product. Try another search.</p>}
      </section>
      <section id="ecosystem" className="border-t border-white/10 py-16"><p className="text-[10px] font-bold tracking-[.2em] text-violet-300">SHARED ECOSYSTEM</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">Connected by design.<br/>Independent by architecture.</h2><div className="mt-8 grid gap-4 md:grid-cols-3">{capabilities.map(([title,desc],i)=><div key={title} className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><span className="text-xs text-emerald-300">0{i+1}</span><h3 className="mt-5 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{desc}</p></div>)}</div></section>
      <footer id="about" className="flex flex-col justify-between gap-4 border-t border-white/10 py-8 text-xs text-slate-500 sm:flex-row"><span>© 2026 Mission Agni · Global Digital Studio</span><span>Frontend preview · Demo data only · Backend not connected</span></footer>
    </div>
  </main>;
}
