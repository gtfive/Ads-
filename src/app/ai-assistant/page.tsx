"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";

type WorkspaceMode = "Ask" | "Plan" | "Analyze" | "Build";
type Message = { id: string; role: "assistant" | "user"; text: string; label?: string; feedback?: "helpful" | "not-helpful" };
type Conversation = { id: string; title: string; messages: Message[] };
type Attachment = { name: string; size: number; type: string };

const workspaceModes: { name: WorkspaceMode; detail: string }[] = [
  { name: "Ask", detail: "Understand a topic" },
  { name: "Plan", detail: "Break work into steps" },
  { name: "Analyze", detail: "Review a problem" },
  { name: "Build", detail: "Shape a product or feature" },
];
const starterPrompts = ["Help me plan my next project", "Explain a difficult idea simply", "Turn my notes into an action plan"];
const welcome: Message = {
  id: "welcome",
  role: "assistant",
  label: "WELCOME",
  text: "Welcome to Agni Assistant. Choose a workspace mode and try a prompt. This preview demonstrates conversation controls, but it is not connected to a live AI model.",
};

function localPreview(prompt: string, mode: WorkspaceMode) {
  const guidance: Record<WorkspaceMode, string[]> = {
    Ask: ["Clarify the goal: what do you want to understand?", "Separate confirmed facts from assumptions.", "List the next question that would make the answer more precise."],
    Plan: ["Define the desired outcome and a measurable finish line.", "Break the work into small, ordered milestones.", "Identify dependencies, risks and the first action."],
    Analyze: ["Describe the current situation and available evidence.", "Compare likely causes, constraints and trade-offs.", "Choose a low-risk test before committing resources."],
    Build: ["Define the user, problem and core use case.", "Map the smallest useful version and its main screens.", "List frontend tasks first, then API, data and security dependencies."],
  };
  return `LOCAL ${mode.toUpperCase()} WORKFLOW PREVIEW\n\nYour input: “${prompt}”\n\nSuggested structure\n${guidance[mode].map((step, index) => `${index + 1}. ${step}`).join("\n")}\n\nNext: refine this outline with your requirements. This is a deterministic frontend template—not an AI-generated answer.`;
}

function makeConversation(id = "chat-initial"): Conversation {
  return { id, title: "New conversation", messages: [welcome] };
}

export default function AIAssistantPage() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [mode, setMode] = useState<WorkspaceMode>("Ask");
  const [conversations, setConversations] = useState<Conversation[]>([makeConversation()]);
  const [activeId, setActiveId] = useState(conversations[0].id);
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [showCitations, setShowCitations] = useState(false);
  const [approval, setApproval] = useState<"pending" | "approved" | "rejected">("pending");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [style, setStyle] = useState("Clear and balanced");
  const [language, setLanguage] = useState("Match my message");
  const [customInstruction, setCustomInstruction] = useState("Use simple language. Ask before making assumptions. Be honest when you are unsure.");
  const [showSaved, setShowSaved] = useState(false);
  const [messageSequence, setMessageSequence] = useState(0);

  const activeConversation = conversations.find((chat) => chat.id === activeId) ?? conversations[0];
  const messages = activeConversation.messages;
  const userMessageCount = useMemo(() => conversations.reduce((count, chat) => count + chat.messages.filter((item) => item.role === "user").length, 0), [conversations]);

  function updateActiveMessages(next: Message[] | ((current: Message[]) => Message[])) {
    setConversations((current) => current.map((chat) => {
      if (chat.id !== activeId) return chat;
      const updated = typeof next === "function" ? next(chat.messages) : next;
      const firstUser = updated.find((item) => item.role === "user");
      return { ...chat, messages: updated, title: firstUser ? firstUser.text.slice(0, 34) + (firstUser.text.length > 34 ? "…" : "") : chat.title };
    }));
  }

  function newConversation() {
    const chat = makeConversation(`chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
    setConversations((current) => [chat, ...current]);
    setActiveId(chat.id);
    setMessage("");
    setAttachment(null);
    setShowCitations(false);
    setApproval("pending");
    setCopiedId(null);
  }

  function sendMessage(value = message) {
    const trimmed = value.trim();
    if (!trimmed && !attachment) return;
    const userText = [trimmed, attachment ? `[Local attachment preview: ${attachment.name}]` : ""].filter(Boolean).join("\n");
    const nextMessageSequence = messageSequence + 1;
    setMessageSequence(nextMessageSequence);
    const userMessage: Message = { id: `user-${nextMessageSequence}`, role: "user", text: userText };
    const response: Message = { id: `assistant-${nextMessageSequence}`, role: "assistant", label: `LOCAL ${mode.toUpperCase()} PREVIEW`, text: localPreview(trimmed || "Review the attached file", mode) };
    updateActiveMessages((current) => [...current, userMessage, response]);
    setMessage("");
    setAttachment(null);
    setShowCitations(true);
  }

  function handleAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setAttachment({ name: file.name, size: file.size, type: file.type || "Unknown file type" });
    event.target.value = "";
  }

  async function copyMessage(item: Message) {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopiedId(item.id);
    } catch {
      setCopiedId("copy-unavailable");
    }
  }

  function setFeedback(id: string, feedback: "helpful" | "not-helpful") {
    updateActiveMessages((current) => current.map((item) => item.id === id ? { ...item, feedback: item.feedback === feedback ? undefined : feedback } : item));
  }

  const sections = [{ label: "Overview", icon: "⌂" }, { label: "Personalization", icon: "◈" }, { label: "Knowledge", icon: "▤" }, { label: "Privacy", icon: "◇" }];

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <div className="mx-auto max-w-[1550px] px-4 py-7 sm:px-7 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[.2em] text-violet-700"><span className="h-2 w-2 rounded-full bg-violet-500" /> MISSION AGNI · PRODUCT PREVIEW</div>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Your AI, on your terms.</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A personal intelligence workspace with conversation controls, transparent sources and user-approved actions.</p>
          </div>
          <div className="flex items-center gap-2"><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">FRONTEND PREVIEW</span><Link href="/products" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">All products ↗</Link></div>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
          <aside aria-label="Assistant navigation and conversation history" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="px-3 py-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-500 text-lg font-black text-white shadow-lg shadow-violet-200">A</div><p className="mt-3 text-sm font-bold">Agni Assistant</p><p className="mt-1 text-[11px] text-slate-400">Personal intelligence workspace</p></div>
            <button type="button" onClick={newConversation} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-3 py-3 text-xs font-bold text-white hover:bg-violet-800">＋ New chat</button>
            <div className="mt-4 space-y-1">{sections.map((item) => <button key={item.label} type="button" onClick={() => setActiveSection(item.label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${activeSection === item.label ? "bg-violet-50 text-violet-800" : "text-slate-500 hover:bg-slate-50"}`}><span className="text-base">{item.icon}</span>{item.label}</button>)}</div>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between px-2"><p className="text-[9px] font-extrabold tracking-[.14em] text-slate-400">RECENT CHATS</p><span className="text-[9px] text-slate-400">{conversations.length}</span></div>
              <div className="mt-2 max-h-64 space-y-1 overflow-y-auto">{conversations.map((chat) => <button key={chat.id} type="button" onClick={() => { setActiveId(chat.id); setActiveSection("Overview"); setShowCitations(false); setAttachment(null); setApproval("pending"); setCopiedId(null); }} className={`w-full rounded-lg px-2.5 py-2 text-left text-[10px] leading-4 ${activeId === chat.id ? "bg-slate-100 font-bold text-slate-800" : "text-slate-500 hover:bg-slate-50"}`}><span className="block truncate">{chat.title}</span><span className="text-[9px] font-normal text-slate-400">{chat.messages.filter((item) => item.role === "user").length} user messages</span></button>)}</div>
            </div>
            <div className="mt-5 rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-extrabold tracking-[.14em] text-slate-400">SESSION ACTIVITY</p><p className="mt-2 text-xl font-semibold">{userMessageCount.toString().padStart(2, "0")}</p><p className="text-[10px] text-slate-500">User messages · local state</p></div>
            <p className="px-3 pt-4 text-[10px] leading-5 text-slate-400">No account, model, server storage or external tool connection is active.</p>
          </aside>

          <section className="min-w-0">
            {activeSection === "Overview" && <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
              <div aria-label="Conversation" className="flex min-h-[min(700px,80vh)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4"><div><p className="text-sm font-bold">{activeConversation.title}</p><p className="mt-1 text-[10px] text-slate-400">Conversation workspace · local session only</p></div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-700">MODEL OFFLINE</span></div>
                <div className="border-b border-slate-100 px-5 py-3"><p className="mb-2 text-[9px] font-extrabold tracking-[.14em] text-slate-400">WORKSPACE MODE</p><div className="flex flex-wrap gap-2">{workspaceModes.map((item) => <button key={item.name} type="button" onClick={() => setMode(item.name)} className={`rounded-xl border px-3 py-2 text-left transition ${mode === item.name ? "border-violet-300 bg-violet-50 text-violet-800" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}><span className="block text-[11px] font-bold">{item.name}</span><span className="mt-0.5 block text-[9px] opacity-70">{item.detail}</span></button>)}</div></div>
                <div aria-live="polite" aria-relevant="additions text" className="flex flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-7">
                  {messages.map((item) => <div key={item.id} className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 ${item.role === "user" ? "bg-violet-700 text-white" : "border border-slate-200 bg-slate-50 text-slate-700"}`}>
                    {item.role === "assistant" && <p className="mb-1 text-[9px] font-extrabold tracking-[.13em] text-violet-700">{item.label ?? "AGNI ASSISTANT · PREVIEW"}</p>}
                    <p className="whitespace-pre-wrap">{item.text}</p>
                    {item.role === "assistant" && <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2"><button type="button" onClick={() => copyMessage(item)} className="rounded-md px-2 py-1 text-[9px] font-bold text-slate-500 hover:bg-white hover:text-violet-700">Copy response</button><button type="button" onClick={() => setFeedback(item.id, "helpful")} className={`rounded-md px-2 py-1 text-[9px] font-bold hover:bg-white ${item.feedback === "helpful" ? "text-emerald-700" : "text-slate-500"}`}>Helpful {item.feedback === "helpful" ? "✓" : "＋"}</button><button type="button" onClick={() => setFeedback(item.id, "not-helpful")} className={`rounded-md px-2 py-1 text-[9px] font-bold hover:bg-white ${item.feedback === "not-helpful" ? "text-rose-700" : "text-slate-500"}`}>Needs work {item.feedback === "not-helpful" ? "✓" : "＋"}</button>{copiedId === item.id && <span className="text-[9px] text-emerald-700">Copied</span>}{copiedId === "copy-unavailable" && <span className="text-[9px] text-amber-700">Clipboard permission unavailable</span>}</div>}
                  </div></div>)}
                  {messages.length === 1 && <div className="mt-auto"><p className="mb-3 text-xs font-semibold text-slate-500">Try a starting point</p><div className="flex flex-wrap gap-2">{starterPrompts.map((prompt) => <button key={prompt} type="button" onClick={() => sendMessage(prompt)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-left text-[11px] font-medium text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-800">{prompt} ↗</button>)}</div></div>}
                </div>
                {attachment && <div className="mx-4 mb-2 flex items-center justify-between rounded-xl border border-violet-200 bg-violet-50 px-3 py-2"><div className="min-w-0"><p className="truncate text-[11px] font-bold text-violet-900">📎 {attachment.name}</p><p className="text-[9px] text-violet-700">{attachment.type} · {(attachment.size / 1024).toFixed(1)} KB · local preview only</p></div><button type="button" onClick={() => setAttachment(null)} className="ml-3 text-[10px] font-bold text-violet-700">Remove</button></div>}
                <form onSubmit={(event) => { event.preventDefault(); sendMessage(); }} className="border-t border-slate-100 p-4 sm:p-5">
                  <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-violet-300">
                    <label aria-label="Attach a local file" className="cursor-pointer rounded-xl px-3 py-3 text-xs font-bold text-slate-500 hover:bg-white hover:text-violet-700" title="Choose a local file">＋<span className="sr-only">Attach a file</span><input aria-label="Choose attachment" type="file" className="hidden" onChange={handleAttachment} /></label>
                    <textarea aria-label="Message to Agni Assistant" value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} rows={2} placeholder="Write a message or describe what you need..." className="max-h-32 min-h-12 flex-1 resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-slate-400" />
                    <button type="submit" disabled={!message.trim() && !attachment} className="rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-40">Send ↑</button>
                  </div>
                  <p role="status" className="mt-2 text-[9px] text-slate-400">Files are not uploaded or parsed. Messages and chats exist only in page memory and disappear on refresh.</p>
                </form>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">SOURCE TRANSPARENCY</p><h2 className="mt-2 text-lg font-semibold">Citations & references</h2><p className="mt-2 text-xs leading-6 text-slate-500">A future assistant should show where an answer came from, when a source was checked and whether it is trusted.</p><button type="button" onClick={() => setShowCitations(!showCitations)} aria-expanded={showCitations} aria-controls="sample-citations" className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50">{showCitations ? "Hide" : "View"} sample citations {showCitations ? "−" : "+"}</button>
                  {showCitations && <div id="sample-citations" className="mt-3 space-y-2"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-extrabold text-violet-700">SAMPLE SOURCE 01</p><p className="mt-1 text-[11px] font-bold">Product requirements note</p><p className="mt-1 text-[10px] text-slate-500">Illustrative internal document · not connected</p></div><div className="rounded-xl bg-slate-50 p-3"><p className="text-[9px] font-extrabold text-violet-700">SAMPLE SOURCE 02</p><p className="mt-1 text-[11px] font-bold">Architecture decision record</p><p className="mt-1 text-[10px] text-slate-500">Illustrative reference · no real citation</p></div><p className="text-[9px] leading-4 text-amber-700">These are interface examples only, not sources used to generate the local preview.</p></div>}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-[10px] font-extrabold tracking-[.16em] text-violet-700">HUMAN-IN-THE-LOOP</p><h2 className="mt-2 text-lg font-semibold">Action approval</h2><p className="mt-2 text-xs leading-6 text-slate-500">Consequential actions must be reviewed before execution. This sample proposal never calls an external service.</p><div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3"><div className="flex items-center justify-between gap-2"><span className="text-[9px] font-extrabold tracking-wide text-slate-500">SAMPLE TOOL PROPOSAL</span><span className="rounded-full bg-white px-2 py-1 text-[9px] font-bold text-slate-500">{approval.toUpperCase()}</span></div><p className="mt-3 text-xs font-bold">Create a draft workspace task</p><p className="mt-1 text-[10px] leading-5 text-slate-500">Proposed action: add a non-published task titled “Review project brief”. No real task will be created.</p><div className="mt-3 flex gap-2"><button type="button" disabled={approval !== "pending"} onClick={() => setApproval("approved")} className="flex-1 rounded-lg bg-violet-700 px-2 py-2 text-[10px] font-bold text-white disabled:opacity-40">Approve preview</button><button type="button" disabled={approval !== "pending"} onClick={() => setApproval("rejected")} className="flex-1 rounded-lg border border-slate-200 px-2 py-2 text-[10px] font-bold text-slate-600 disabled:opacity-40">Reject</button></div>{approval !== "pending" && <button type="button" onClick={() => setApproval("pending")} className="mt-2 text-[9px] font-bold text-violet-700">Reset demo state</button>}</div></div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">ARCHITECTURE & ROADMAP</p><div className="mt-3 space-y-2"><Link href="/ai-assistant/architecture" className="block rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs font-bold text-violet-800 hover:bg-violet-100">AI Assistant Architecture ↗<span className="mt-1 block text-[10px] font-normal">Module dependencies and security boundaries</span></Link><Link href="/ai-assistant/model-studio" className="block rounded-xl border border-slate-200 p-3 text-xs font-bold text-slate-800 hover:bg-slate-50">Agni Model Studio ↗</Link><Link href="/ai-assistant/knowledge-engine" className="block rounded-xl border border-slate-200 p-3 text-xs font-bold text-slate-800 hover:bg-slate-50">Agni Knowledge Engine ↗</Link><Link href="/ai-assistant/memory-workspace" className="block rounded-xl border border-slate-200 p-3 text-xs font-bold text-slate-800 hover:bg-slate-50">Memory & Behaviour Workspace ↗</Link></div></div>
              </div>
            </div>}

            {activeSection === "Personalization" && <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">YOUR ASSISTANT SETTINGS</p><h2 className="mt-2 text-2xl font-semibold">Make it work your way.</h2><p className="mt-2 text-sm leading-6 text-slate-500">These controls are visual-only until account services are connected.</p><label className="mt-7 block text-xs font-bold text-slate-700">Response style</label><div className="mt-2 grid gap-2 sm:grid-cols-3">{["Concise", "Clear and balanced", "Detailed"].map((item) => <button key={item} type="button" onClick={() => { setStyle(item); setShowSaved(false); }} className={`rounded-xl border px-3 py-3 text-xs font-semibold ${style === item ? "border-violet-300 bg-violet-50 text-violet-800" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{item}</button>)}</div><label className="mt-6 block text-xs font-bold text-slate-700" htmlFor="agni-language">Preferred language</label><select id="agni-language" value={language} onChange={(event) => { setLanguage(event.target.value); setShowSaved(false); }} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-300"><option>Match my message</option><option>Hindi</option><option>English</option><option>Hinglish</option></select><label className="mt-6 block text-xs font-bold text-slate-700" htmlFor="agni-instructions">Custom interaction instructions</label><textarea id="agni-instructions" value={customInstruction} onChange={(event) => { setCustomInstruction(event.target.value); setShowSaved(false); }} rows={5} className="mt-2 w-full rounded-xl border border-slate-200 p-4 text-sm leading-6 outline-none focus:border-violet-300" /><div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={() => setShowSaved(true)} className="rounded-xl bg-violet-700 px-5 py-3 text-xs font-bold text-white hover:bg-violet-800">Save preview settings</button>{showSaved && <span className="text-xs font-semibold text-emerald-700">Preview settings applied on this page.</span>}</div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-[10px] font-extrabold tracking-[.16em] text-slate-400">CURRENT PREVIEW</p><div className="mt-5 space-y-4 text-xs"><div><p className="text-slate-400">Response style</p><p className="mt-1 font-bold text-slate-800">{style}</p></div><div><p className="text-slate-400">Language</p><p className="mt-1 font-bold text-slate-800">{language}</p></div><div><p className="text-slate-400">Custom instructions</p><p className="mt-1 whitespace-pre-wrap leading-5 text-slate-700">{customInstruction || "No custom instructions added."}</p></div></div><div className="mt-6 rounded-xl bg-amber-50 p-3 text-[10px] leading-5 text-amber-800">This preview does not store settings in an account or train a model.</div></div></div>}

            {activeSection === "Knowledge" && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">CUSTOMER-CONTROLLED KNOWLEDGE</p><h2 className="mt-2 text-2xl font-semibold">Give your assistant useful context.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">A future knowledge workspace for approved documents, business information and reference material. Customers will control what is added, used and removed.</p><div className="mt-7 grid gap-3 sm:grid-cols-3">{[{title:"Business profile",desc:"Company details and approved product information",icon:"▧"},{title:"Reference library",desc:"Documents and trusted knowledge sources",icon:"▤"},{title:"Usage permissions",desc:"Choose which sources the assistant may use",icon:"◇"}].map((item) => <div key={item.title} className="rounded-xl border border-slate-200 p-5"><span className="text-2xl text-violet-700">{item.icon}</span><h3 className="mt-4 text-sm font-bold">{item.title}</h3><p className="mt-2 text-xs leading-5 text-slate-500">{item.desc}</p></div>)}</div><div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-xs text-slate-500">Document upload, indexing and retrieval are planned. The attachment control in Overview only previews local file metadata.</div></div>}

            {activeSection === "Privacy" && <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><p className="text-[10px] font-extrabold tracking-[.17em] text-violet-700">PRIVACY & CONTROL</p><h2 className="mt-2 text-2xl font-semibold">Personalization with boundaries.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">The assistant should use only information needed for a clear purpose, with transparent controls and appropriate consent.</p><div className="mt-7 space-y-3">{[{title:"Preference memory",desc:"Remember selected language and response style only when the customer enables it."},{title:"Behaviour insights",desc:"Use limited, purpose-bound usage patterns; avoid sensitive inference and intrusive profiling."},{title:"Data visibility",desc:"Explain what is used, why it is used and how the customer can change or delete it."},{title:"Retention controls",desc:"Set retention limits and provide deletion and export pathways."}].map((item) => <div key={item.title} className="rounded-xl border border-slate-200 p-4"><h3 className="text-sm font-bold">{item.title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{item.desc}</p></div>)}</div><div className="mt-6 rounded-xl bg-emerald-50 p-4 text-xs leading-5 text-emerald-900">Privacy principle: useful personalization must never depend on secretly collecting or exploiting personal behaviour.</div></div>}
          </section>
        </div>
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400"><span>MISSION AGNI · AI ASSISTANT CONVERSATION EXPERIENCE 2.0</span><span>Frontend only · No live model, storage, upload or tool execution</span></footer>
      </div>
    </main>
  );
}
