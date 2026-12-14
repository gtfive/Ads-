"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Message = { role: "assistant" | "user"; text: string; label?: string };
type WorkspaceMode = "Ask" | "Plan" | "Analyze" | "Build";

const workspaceModes: { name: WorkspaceMode; detail: string }[] = [
  { name: "Ask", detail: "Understand a topic" },
  { name: "Plan", detail: "Break work into steps" },
  { name: "Analyze", detail: "Review a problem" },
  { name: "Build", detail: "Shape a product or feature" },
];

const starterPrompts = [
  "Help me plan my next project",
  "Explain a difficult idea simply",
  "Turn my notes into an action plan",
];

const sections = [
  { label: "Overview", icon: "⌂" },
  { label: "Personalization", icon: "◈" },
  { label: "Knowledge", icon: "▤" },
  { label: "Privacy", icon: "◇" },
];

export default function AIAssistantPage() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<WorkspaceMode>("Ask");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", label: "WELCOME", text: "Welcome to Agni Assistant. Choose a workspace mode and try a prompt. This preview can demonstrate the workflow, but it is not connected to a live AI model." },
  ]);
  const [style, setStyle] = useState("Clear and balanced");
  const [language, setLanguage] = useState("Match my message");
  const [customInstruction, setCustomInstruction] = useState("Use simple language. Ask before making assumptions. Be honest when you are unsure.");
  const [showSaved, setShowSaved] = useState(false);

  const responseCount = useMemo(() => messages.filter((item) => item.role === "user").length, [messages]);

  function createLocalPreview(prompt: string, selectedMode: WorkspaceMode) {
    const modeGuidance: Record<WorkspaceMode, string[]> = {
      Ask: ["Clarify the goal: what do you want to understand?", "Separate confirmed facts from assumptions.", "List the next question that would make the answer more precise."],
      Plan: ["Define the desired outcome and a measurable finish line.", "Break the work into small, ordered milestones.", "Identify dependencies, risks and the first action."],
      Analyze: ["Describe the current situation and the evidence available.", "Compare likely causes, constraints and trade-offs.", "Choose a low-risk test before committing resources."],
      Build: ["Define the user, problem and core use case.", "Map the smallest useful version and its main screens.", "List frontend tasks first, then APIs, data and security dependencies."],
    };
    return `LOCAL ${selectedMode.toUpperCase()} WORKFLOW PREVIEW\n\nYour input: “${prompt}”\n\nSuggested structure\n${modeGuidance[selectedMode].map((step, index) => `${index + 1}. ${step}`).join("\n")}\n\nNext: refine this outline with your requirements. This is a deterministic frontend template—not an AI-generated answer.`;
  }

  function sendMessage(value = message) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setMessages((current) => [
      ...current,
      { role: "user", text: trimmed },
      { role: "assistant", label: `LOCAL ${mode.toUpperCase()} PREVIEW`, text: createLocalPreview(trimmed, mode) },
    ]);
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[.2em] text-violet-700"><span className="h-2 w-2 rounded-full bg-violet-500" /> MISSION AGNI · PRODUCT PREVIEW</div>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Your AI, on your terms.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A personal assistant that adapts to how you work, communicates clearly and keeps privacy in view.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">FRONTEND PREVIEW</span>
            <Link href="/products" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">All products ↗</Link>
          </div>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="px-3 py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 text-lg font-black text-white shadow-lg shadow-violet-200">A</div>
              <p className="mt-3 text-sm font-bold">Agni Assistant</p>
              <p className="mt-1 text-[11px] text-slate-400">Personal intelligence workspace</p>
            </div>
            <div className="mt-3 space-y-1">
              {sections.map((item) => (
                <button key={item.label} type="button" onClick={() => setActiveSection(item.label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${activeSection === item.label ? "bg-violet-50 text-violet-800" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
                  <span className="text-base">{item.icon}</span>{item.label}
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-slate-50 p-3">
              <p className="text-[9px] font-extrabold tracking-[.14em] text-slate-400">PREVIEW ACTIVITY</p>
              <p className="mt-2 text-xl font-semibold">{responseCount.toString().padStart(2, "0")}</p>
              <p className="text-[10px] text-slate-500">Messages in this session</p>
            </div>
            <p className="px-3 pt-4 text-[10px] leading-5 text-slate-400">No account, memory or model connection is active in this preview.</p>
          </aside>

          <section className="min-w-0">
            {activeSection === "Overview" && (
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                <div className="flex min-h-[650px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div><p className="text-sm font-bold">New conversation</p><p className="mt-1 text-[10px] text-slate-400">A private space for your ideas</p></div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-500">MODEL OFFLINE</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-7">
                    {messages.map((item, index) => (
                      <div key={index} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${item.role === "user" ? "bg-violet-700 text-white" : "border border-slate-200 bg-slate-50 text-slate-700"}`}>
                          {item.role === "assistant" && <p className="mb-1 text-[9px] font-extrabold tracking-[.13em] text-violet-700">{item.label ?? "AGNI ASSISTANT · PREVIEW"}</p>}
                          {item.text}
                        </div>
                      </div>
                    ))}
                    {messages.length === 1 && <div className="mt-auto">
                      <p className="mb-3 text-xs font-semibold text-slate-500">Try a starting point</p>
                      <div className="flex flex-wrap gap-2">{starterPrompts.map((prompt) => <button key={prompt} type="button" onClick={() => sendMessage(prompt)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-left text-[11px] font-medium text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800">{prompt} ↗</button>)}</div>
                    </div>}
                  </div>
                  <form onSubmit={(event) => { event.preventDefault(); sendMessage(); }} className="border-t border-slate-100 p-4 sm:p-5">
                    <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-violet-300">
                      <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={2} placeholder="Write a message or describe what you need..." className="max-h-32 min-h-12 flex-1 resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-slate-400" />
                      <button type="submit" disabled={!message.trim()} className="rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-40">Send ↑</button>
                    </div>
                    <p className="mt-2 text-[9px] text-slate-400">Local template preview · Messages stay in this page state and are not sent to a model or stored.</p>
                  </form>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">ADAPTIVE BY DESIGN</p>
                    <h2 className="mt-2 text-lg font-semibold">Learns your preferences, not your private life.</h2>
                    <p className="mt-2 text-xs leading-6 text-slate-500">Customers can choose response style, language and helpful context. Sensitive profiling is not a product goal.</p>
                    <button type="button" onClick={() => setActiveSection("Personalization")} className="mt-4 text-xs font-bold text-violet-700">Set preferences ↗</button>
                    <Link href="/ai-assistant/architecture" className="mt-3 block rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs font-bold text-violet-800 hover:bg-violet-100"><span className="block">AI Assistant Architecture ↗</span><span className="mt-1 block text-[10px] font-normal text-violet-700">Explore module dependencies, security boundaries and delivery phases</span></Link>
                    <Link href="/ai-assistant/model-studio" className="mt-3 block rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs font-bold text-violet-800 hover:bg-violet-100"><span className="block">Explore Agni Model Studio ↗</span><span className="mt-1 block text-[10px] font-normal text-violet-700">Our own-model roadmap, training, evaluation and inference workspace</span></Link>
                    <Link href="/ai-assistant/memory-workspace" className="mt-3 block rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-bold text-slate-800 hover:bg-slate-100"><span className="block">Memory & Behaviour Workspace ↗</span><span className="mt-1 block text-[10px] font-normal text-slate-500">Customer-controlled preferences, privacy and trend settings</span></Link>
                    <Link href="/ai-assistant/knowledge-engine" className="mt-3 block rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold text-slate-800 hover:bg-slate-50"><span className="block">Agni Knowledge Engine ↗</span><span className="mt-1 block text-[10px] font-normal text-slate-500">Customer-owned sources, access scopes and grounded answers</span></Link>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">DESIGNED FOR TRUST</p>
                    <div className="mt-4 space-y-3">
                      {["Clear privacy controls", "Customer-approved memory", "Honest answer boundaries", "No manipulative profiling"].map((item) => <div key={item} className="flex items-center gap-2 text-xs font-medium text-slate-600"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">✓</span>{item}</div>)}
                    </div>
                    <button type="button" onClick={() => setActiveSection("Privacy")} className="mt-4 text-xs font-bold text-violet-700">Explore privacy controls ↗</button>
                  </div>
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
                    <p className="text-xs font-bold text-slate-700">Own-model direction</p>
                    <p className="mt-2 text-xs leading-6 text-slate-500">Model selection, evaluation and self-hosted inference will be designed as Mission Agni capabilities in a later phase.</p>
                    <span className="mt-3 inline-flex rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-slate-500">PLANNED · NOT CONNECTED</span>
                  </div>
                </div>
              </div>
            )}

            {activeSection === "Personalization" && (
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">YOUR ASSISTANT SETTINGS</p>
                  <h2 className="mt-2 text-2xl font-semibold">Make it work your way.</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Choose how your assistant should communicate. These controls are visual-only until account services are connected.</p>
                  <label className="mt-7 block text-xs font-bold text-slate-700">Response style</label>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">{["Concise", "Clear and balanced", "Detailed"].map((item) => <button key={item} type="button" onClick={() => { setStyle(item); setShowSaved(false); }} className={`rounded-xl border px-3 py-3 text-xs font-semibold ${style === item ? "border-violet-300 bg-violet-50 text-violet-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{item}</button>)}</div>
                  <label className="mt-6 block text-xs font-bold text-slate-700" htmlFor="agni-language">Preferred language</label>
                  <select id="agni-language" value={language} onChange={(event) => { setLanguage(event.target.value); setShowSaved(false); }} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-300"><option>Match my message</option><option>Hindi</option><option>English</option><option>Hinglish</option></select>
                  <label className="mt-6 block text-xs font-bold text-slate-700" htmlFor="agni-instructions">Custom interaction instructions</label>
                  <textarea id="agni-instructions" value={customInstruction} onChange={(event) => { setCustomInstruction(event.target.value); setShowSaved(false); }} rows={5} className="mt-2 w-full rounded-xl border border-slate-200 p-4 text-sm leading-6 outline-none focus:border-violet-300" />
                  <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={() => setShowSaved(true)} className="rounded-xl bg-violet-700 px-5 py-3 text-xs font-bold text-white hover:bg-violet-800">Save preview settings</button>{showSaved && <span className="text-xs font-semibold text-emerald-700">Preview settings applied on this page.</span>}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">CURRENT PREVIEW</p>
                  <div className="mt-5 space-y-4 text-xs"><div><p className="text-slate-400">Response style</p><p className="mt-1 font-bold text-slate-800">{style}</p></div><div><p className="text-slate-400">Language</p><p className="mt-1 font-bold text-slate-800">{language}</p></div><div><p className="text-slate-400">Custom instructions</p><p className="mt-1 whitespace-pre-wrap leading-5 text-slate-700">{customInstruction || "No custom instructions added."}</p></div></div>
                  <div className="mt-6 rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-800">This preview does not store settings in an account or train a model.</div>
                </div>
              </div>
            )}

            {activeSection === "Knowledge" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">CUSTOMER-CONTROLLED KNOWLEDGE</p>
                <h2 className="mt-2 text-2xl font-semibold">Give your assistant useful context.</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A future knowledge workspace for approved documents, business information and reference material. Customers will control what is added, used and removed.</p>
                <div className="mt-7 grid gap-3 sm:grid-cols-3">{[{title:"Business profile",desc:"Company details and approved product information",icon:"▧"},{title:"Reference library",desc:"Documents and trusted knowledge sources",icon:"▤"},{title:"Usage permissions",desc:"Choose which sources the assistant may use",icon:"◇"}].map((item) => <div key={item.title} className="rounded-xl border border-slate-200 p-5"><span className="text-2xl text-violet-700">{item.icon}</span><h3 className="mt-4 text-sm font-bold">{item.title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{item.desc}</p></div>)}</div>
                <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-xs text-slate-500">Document upload, indexing and retrieval are planned. No files are uploaded or processed in this preview.</div>
              </div>
            )}

            {activeSection === "Privacy" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">PRIVACY & CONTROL</p>
                <h2 className="mt-2 text-2xl font-semibold">Personalization with boundaries.</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">The assistant should use only information needed for a clear purpose, with transparent controls and appropriate consent.</p>
                <div className="mt-7 space-y-3">{[{title:"Preference memory",desc:"Remember selected language and response style only when the customer enables it."},{title:"Behaviour insights",desc:"Use limited, purpose-bound usage patterns; avoid sensitive inference and intrusive profiling."},{title:"Data visibility",desc:"Explain what is used, why it is used and how the customer can change or delete it."},{title:"Retention controls",desc:"Set retention limits and provide deletion and export pathways."}].map((item) => <div key={item.title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-bold">{item.title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{item.desc}</p></div>)}</div>
                <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-xs leading-5 text-emerald-900">Privacy principle: useful personalization must never depend on secretly collecting or exploiting personal behaviour.</div>
              </div>
            )}
          </section>
        </div>
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400"><span>MISSION AGNI · AI ASSISTANT CONCEPT</span><span>Frontend preview only · No model or backend connected</span></footer>
      </div>
    </main>
  );
}
