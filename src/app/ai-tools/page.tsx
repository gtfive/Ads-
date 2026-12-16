"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/ui/page-header";

const tools = [
  ["Campaign strategist","Turn a campaign goal into an audience, channel and measurement brief.","Marketing"],
  ["Creative assistant","Develop original ad angles, headlines and creative test concepts.","Creative"],
  ["Performance analyst","Explain changes and anomalies using connected campaign data.","Analytics"],
  ["Audience planner","Organize audience hypotheses and targeting questions.","Planning"],
  ["Content studio","Prepare platform-aware copy variations and content calendars.","Content"],
  ["Workflow assistant","Break business tasks into clear, reviewable steps.","Operations"],
];

export default function AIToolsPage() {
  const [selected,setSelected]=useState(tools[0][0]);
  const [prompt,setPrompt]=useState("");
  const [notice,setNotice]=useState("");
  return <AppShell active="ai-tools"><main><PageHeader title="AI Tools" description="A focused collection of AI-assisted workflows for advertising, analytics, creative work and business operations." action={<span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">AI service not connected</span>}/>
    <section className="rounded-3xl bg-[#17152b] p-6 text-white sm:p-8"><p className="text-[10px] font-extrabold tracking-[.18em] text-violet-200">MISSION SKY · AI WORKBENCH</p><h2 className="mt-3 text-3xl font-semibold">Make better decisions, faster.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100/80">Choose a workflow, describe the outcome and prepare a structured brief. AI execution becomes available after a secure model service is configured.</p><div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{tools.map(([name,desc,tag])=><button key={name} type="button" onClick={()=>{setSelected(name);setNotice("");}} className={"rounded-2xl border p-4 text-left transition "+(selected===name?"border-violet-300 bg-white text-slate-900":"border-white/15 bg-white/[.06] text-white hover:bg-white/10")}><span className={"text-[10px] font-bold uppercase tracking-wider "+(selected===name?"text-violet-700":"text-violet-200")}>{tag}</span><span className="mt-3 block text-sm font-bold">{name}</span><span className={"mt-1 block text-xs leading-5 "+(selected===name?"text-slate-500":"text-violet-100/70")}>{desc}</span></button>)}</div></section>
    <section className="mt-5 grid gap-5 xl:grid-cols-[1fr_320px]"><div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h3 className="text-lg font-semibold">{selected}</h3><p className="mt-1 text-sm text-slate-500">Prepare your request for this AI workflow.</p><label className="mt-5 block text-xs font-bold text-slate-600" htmlFor="ai-tool-prompt">What outcome do you need?</label><textarea id="ai-tool-prompt" value={prompt} onChange={e=>{setPrompt(e.target.value);setNotice("");}} rows={5} placeholder="Describe the business goal, context, audience and constraints..." className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 outline-none focus:border-violet-400"/><button type="button" onClick={()=>setNotice(prompt.trim()?"Your brief is prepared locally. No prompt has been sent to an AI provider because no model connection is configured.":"Add a short description to prepare your brief.")} className="mt-4 rounded-xl bg-violet-700 px-5 py-3 text-xs font-bold text-white hover:bg-violet-800">Prepare AI brief</button>{notice&&<p role="status" className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-5 text-violet-900">{notice}</p>}</div><aside className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-bold">AI service status</h3><div className="mt-4 flex items-center justify-between border-b border-slate-100 py-3"><span className="text-xs text-slate-600">Model provider</span><span className="text-[10px] font-bold text-amber-700">Not configured</span></div><div className="flex items-center justify-between border-b border-slate-100 py-3"><span className="text-xs text-slate-600">Prompt execution</span><span className="text-[10px] font-bold text-slate-500">Disabled</span></div><div className="flex items-center justify-between py-3"><span className="text-xs text-slate-600">Data permissions</span><span className="text-[10px] font-bold text-slate-500">Not granted</span></div><p className="mt-3 text-xs leading-5 text-slate-500">No external model is called from this frontend preview. Configure provider access, permissions and logging before enabling execution.</p></aside></section>
  </main></AppShell>;
}
