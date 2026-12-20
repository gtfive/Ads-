"use client";

import Link from "next/link";
import { useState } from "react";

const tools = [
  ["Image workshop", "Create visual concepts and edit existing assets.", "/ai-studio/image-tools", "✳"],
  ["Video workshop", "Plan short clips, scenes and shot sequences.", "/ai-studio/video-tools", "▶"],
  ["AI writing", "Draft, rewrite and organize content.", "/ai-studio/writing", "Aa"],
  ["Design workspace", "Explore layouts, brand systems and visual assets.", "/ai-studio/design", "▧"],
];
const templates = ["Social media campaign", "Product launch visual", "Short video storyboard", "Brand introduction"];

export default function AIStudioPage() {
  const [active, setActive] = useState("Image");
  const [prompt, setPrompt] = useState("");
  const [notice, setNotice] = useState("");
  const [ratio, setRatio] = useState("Square · 1:1");
  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-[10px] font-extrabold tracking-[.2em] text-violet-700">MISSION AGNI · CREATIVE WORKSPACE</p><h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Make ideas visible.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A unified studio for visual concepts, short-form video, writing and design—organized around your creative workflow.</p></div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">FRONTEND PREVIEW · GENERATION OFFLINE</span>
        </div>

        <section className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,.7fr)]">
          <div className="overflow-hidden rounded-3xl bg-[#17152b] p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[10px] font-bold tracking-[.18em] text-violet-200">CREATION DESK</span><span className="rounded-full bg-white/10 px-3 py-1 text-[9px] font-bold text-violet-100">CONCEPT MODE</span></div>
            <h2 className="mt-5 max-w-xl text-2xl font-semibold sm:text-3xl">What would you like to create today?</h2>
            <div className="mt-6 flex flex-wrap gap-2">{["Image", "Video", "Writing", "Design"].map((item) => <button key={item} type="button" onClick={() => { setActive(item); setNotice(""); }} className={"rounded-xl px-4 py-2 text-xs font-semibold " + (active === item ? "bg-white text-violet-900" : "bg-white/10 text-white hover:bg-white/15")}>{item}</button>)}</div>
            <label htmlFor="creative-prompt" className="mt-5 block text-xs font-semibold text-violet-100">Describe your {active.toLowerCase()} idea</label>
            <textarea id="creative-prompt" value={prompt} onChange={(event) => { setPrompt(event.target.value); setNotice(""); }} rows={4} placeholder="Describe the result you want, your audience and the mood..." className="mt-2 w-full rounded-2xl border border-white/15 bg-white/10 p-4 text-sm leading-6 text-white outline-none placeholder:text-violet-200/60 focus:border-violet-300" />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><select value={ratio} onChange={(event) => setRatio(event.target.value)} className="rounded-xl border border-white/15 bg-[#292640] px-3 py-2.5 text-xs text-white"><option>Square · 1:1</option><option>Portrait · 9:16</option><option>Landscape · 16:9</option></select><button type="button" onClick={() => setNotice(prompt.trim() ? "Your creative brief is ready for review. Generation is disabled until the AI service is connected." : "Add a short description before preparing your brief.")} className="rounded-xl bg-white px-5 py-3 text-xs font-bold text-violet-900 hover:bg-violet-100">Prepare creative brief ↗</button></div>
            {notice && <p role="status" className="mt-4 rounded-xl border border-white/15 bg-white/10 p-3 text-xs leading-5 text-violet-100">{notice}</p>}
            <p className="mt-4 text-[9px] text-violet-200/70">No content is generated, uploaded or sent to an AI model in this preview.</p>
          </div>
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">YOUR CREATIVE SPACE</p><h2 className="mt-2 text-xl font-semibold">One studio. Multiple workflows.</h2><p className="mt-2 text-xs leading-6 text-slate-500">Move from a rough idea to a structured brief, then keep related work organized in one place.</p>
            <div className="mt-6 space-y-3">{[["01", "Brief", "Define the goal and audience."], ["02", "Create", "Choose the right creative tool."], ["03", "Review", "Compare and refine concepts."], ["04", "Organize", "Save work into collections."]].map(([n, title, desc]) => <div key={n} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-[10px] font-extrabold text-violet-700">{n}</span><div><p className="text-xs font-bold">{title}</p><p className="mt-1 text-[10px] text-slate-500">{desc}</p></div></div>)}</div>
          </aside>
        </section>

        <section className="mt-10"><div className="flex flex-wrap items-end justify-between gap-2"><div><p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">WORKSPACES</p><h2 className="mt-2 text-2xl font-semibold">Choose your creative tool</h2></div><span className="text-[10px] text-slate-400">4 workspaces</span></div><div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tools.map(([title, desc, href, icon]) => <Link key={title} href={href} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-md"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-700">{icon}</span><h3 className="mt-5 text-sm font-bold">{title}</h3><p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">{desc}</p><span className="mt-5 inline-block text-[10px] font-bold text-violet-700 group-hover:text-violet-900">Open workspace ↗</span></Link>)}</div></section>

        <section className="mt-10"><div className="flex items-end justify-between"><div><p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">START FASTER</p><h2 className="mt-2 text-2xl font-semibold">Creative templates</h2></div><Link href="/ai-studio/templates" className="text-xs font-semibold text-violet-700">Browse all ↗</Link></div><div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{templates.map((item, index) => <Link key={item} href="/ai-studio/templates" className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-violet-300"><span className="text-[10px] font-bold text-slate-400">TEMPLATE 0{index + 1}</span><p className="mt-4 text-sm font-semibold">{item}</p><p className="mt-2 text-[10px] text-slate-500">A reusable starting point · Preview only</p></Link>)}</div></section>
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">RECENT WORK</p><h2 className="mt-2 text-lg font-semibold">Your creations will appear here</h2><p className="mt-1 text-xs text-slate-500">No saved work is shown because storage is not connected.</p></div><Link href="/ai-studio/my-creations" className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600">Open my creations ↗</Link></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="h-24 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-50" /><div className="h-24 rounded-xl bg-gradient-to-br from-sky-100 to-cyan-50" /><div className="h-24 rounded-xl bg-gradient-to-br from-amber-100 to-rose-50" /></div></section>
        <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400"><span>MISSION AGNI · AI STUDIO</span><span>Frontend only · Generation and storage not connected</span></footer>
      </div>
    </main>
  );
}
