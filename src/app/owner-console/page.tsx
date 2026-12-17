"use client";

import { useMemo, useState } from "react";

type Section = "overview" | "website" | "navigation" | "catalogue" | "services" | "team" | "integrations" | "campaigns" | "activity" | "security" | "history";
type Status = "Available" | "In Development" | "In Progress" | "Maintenance" | "Planned" | "Coming Soon" | "Beta" | "Temporarily Unavailable";

const navigation: { id: Section; label: string; group: string; icon: string }[] = [
  { id: "overview", label: "Control Center", group: "Workspace", icon: "◫" },
  { id: "website", label: "Website Control", group: "Manage", icon: "▣" },
  { id: "navigation", label: "Navigation & Sections", group: "Manage", icon: "☷" },
  { id: "catalogue", label: "Content Catalogue", group: "Manage", icon: "▤" },
  { id: "services", label: "Service Availability", group: "Manage", icon: "◈" },
  { id: "team", label: "Team & Roles", group: "People", icon: "♙" },
  { id: "integrations", label: "Private Integrations", group: "Intelligence", icon: "⌘" },
  { id: "campaigns", label: "Campaign Intelligence", group: "Intelligence", icon: "↗" },
  { id: "activity", label: "Activity Log", group: "Security", icon: "≋" },
  { id: "security", label: "Security Center", group: "Security", icon: "⬡" },
  { id: "history", label: "Version History", group: "Security", icon: "↶" },
];

const initialServices: { name: string; category: string; status: Status; note: string; message: string; launchDate: string }[] = [
  { name: "Ads & Campaign Intelligence", category: "Business", status: "Available", note: "Campaign performance workspace", message: "Explore campaign performance insights.", launchDate: "" },
  { name: "AI Studio", category: "Creative AI", status: "In Development", note: "Creative tools and workflows", message: "We are building new creative workflows.", launchDate: "" },
  { name: "Learning Discovery", category: "Learning", status: "Planned", note: "Learning and career discovery", message: "More learning experiences are planned.", launchDate: "" },
  { name: "AI Assistant", category: "AI", status: "Beta", note: "Conversational AI workspace", message: "Try the early assistant experience.", launchDate: "" },
  { name: "API & Integrations", category: "Platform", status: "Coming Soon", note: "Connect external platforms", message: "Platform connections are coming soon.", launchDate: "" },
];

const statusOptions: Status[] = ["Available", "In Development", "In Progress", "Maintenance", "Planned", "Coming Soon", "Beta", "Temporarily Unavailable"];

function Metric({ label, value, hint }: { label: string; value: string; hint: string }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-slate-400">{label}</p><p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{hint}</p></div>;
}

export default function OwnerConsolePage() {
  const [section, setSection] = useState<Section>("overview");
  const [services, setServices] = useState(initialServices);
  const [siteTitle, setSiteTitle] = useState("Mission Agni");
  const [logoText, setLogoText] = useState("A.");
  const [ctaText, setCtaText] = useState("Explore ecosystem");
  const [siteDescription, setSiteDescription] = useState("A unified AI technology ecosystem for business, learning and intelligent workflows.");
  const [banner, setBanner] = useState("Build smarter. Move forward.");
  const [published, setPublished] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [catalogue, setCatalogue] = useState([
    { id: 1, name: "AI Campaign Intelligence", type: "Product", description: "Campaign analytics and performance insights", status: "Published", archived: false, featured: true },
    { id: 2, name: "AI Studio", type: "Service", description: "Creative AI tools and workflows", status: "Draft", archived: false, featured: false },
    { id: 3, name: "Learning Discovery", type: "Course", description: "Explore learning and career pathways", status: "Planned", archived: false, featured: false },
    { id: 4, name: "AI Assistant", type: "Tool", description: "Personal AI workspace", status: "Published", archived: false, featured: true },
  ]);
  const [publicLinks, setPublicLinks] = useState([
    { id: "business", label: "Business", href: "/business-solutions", visible: true },
    { id: "campaigns", label: "Ads & Campaigns", href: "/analytics", visible: true },
    { id: "services", label: "All Services", href: "/hub", visible: true },
    { id: "products", label: "Products", href: "/products", visible: true },
    { id: "learning", label: "Learning Discovery", href: "/learning", visible: true },
    { id: "studio", label: "AI Studio", href: "/ai-studio", visible: true },
    { id: "assistant", label: "AI Assistant", href: "/ai-assistant", visible: true },
    { id: "integrations", label: "API & Integrations", href: "/integrations", visible: true },
    { id: "marketplace", label: "Marketplace", href: "/marketplace", visible: true },
    { id: "developers", label: "Developers", href: "/developers", visible: true },
    { id: "pricing", label: "Pricing", href: "/pricing", visible: true },
    { id: "support", label: "Help & Support", href: "/support", visible: true },
  ]);
  const [publicSections, setPublicSections] = useState([
    { id: "hero", name: "Homepage hero banner", description: "Main headline, description and primary call to action", visible: true },
    { id: "featured", name: "Featured products & services", description: "Selected items highlighted on the homepage", visible: true },
    { id: "business", name: "Business solutions", description: "Business-focused product and service introduction", visible: true },
    { id: "learning", name: "Learning discovery", description: "Learning and career discovery entry point", visible: true },
    { id: "tools", name: "AI tools showcase", description: "Public preview of available AI tools", visible: true },
    { id: "trust", name: "Trust & platform information", description: "Security, platform information and trust content", visible: true },
    { id: "footer", name: "Footer navigation", description: "Footer links and contact information", visible: true },
  ]);
  const [rolePermissions, setRolePermissions] = useState({
    Manager: ["website", "catalogue", "services", "activity"],
    Employee: ["catalogue", "services"],
    Partner: ["campaigns"],
  });
  const [versions, setVersions] = useState(() => [{
    id: 1,
    label: "Initial workspace baseline",
    createdAt: "Session start",
    snapshot: { siteTitle, logoText, ctaText, siteDescription, banner, catalogue, services, publicLinks, publicSections, rolePermissions },
  }]);
  const [versionLabel, setVersionLabel] = useState("");
  const [showContentForm, setShowContentForm] = useState(false);
  const [contentName, setContentName] = useState("");
  const [contentType, setContentType] = useState("Product");
  const [contentDescription, setContentDescription] = useState("");
  const [editingContentId, setEditingContentId] = useState<number | null>(null);


  const active = navigation.find((item) => item.id === section)!;
  const filteredServices = useMemo(() => services.filter((item) => (item.name + " " + item.category).toLowerCase().includes(search.toLowerCase())), [services, search]);

  function updateStatus(index: number, status: Status) {
    setServices((current) => current.map((service, i) => i === index ? { ...service, status } : service));
    setPublished(false);
  }

  function publishDraft() {
    setPublished(true);
    setNotice("Preview state marked as ready to publish. Changes are still local to this prototype and are not saved to the live website.");
  }

  function createVersion() {
    const label = versionLabel.trim() || `Workspace checkpoint ${versions.length + 1}`;
    const snapshot = { siteTitle, logoText, ctaText, siteDescription, banner, catalogue, services, publicLinks, publicSections, rolePermissions };
    setVersions((current) => [...current, { id: Date.now(), label, createdAt: new Date().toLocaleString(), snapshot }].slice(-10));
    setVersionLabel("");
    setNotice("A local session checkpoint was created. It is not stored permanently and will be cleared when this page session resets.");
  }

  function restoreVersion(version: (typeof versions)[number]) {
    setSiteTitle(version.snapshot.siteTitle);
    setLogoText(version.snapshot.logoText);
    setCtaText(version.snapshot.ctaText);
    setSiteDescription(version.snapshot.siteDescription);
    setBanner(version.snapshot.banner);
    setCatalogue(version.snapshot.catalogue);
    setServices(version.snapshot.services);
    setPublicLinks(version.snapshot.publicLinks);
    setPublicSections(version.snapshot.publicSections);
    setRolePermissions(version.snapshot.rolePermissions);
    setPublished(false);
    setNotice(`Restored "${version.label}" in this local preview. No live website content was changed.`);
  }

  return (
    <main className="min-h-screen bg-[#f4f6fa] text-slate-900">
      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-800 bg-[#101827] text-white transition-transform lg:static lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-300 text-base font-black text-slate-950">A.</div>
            <div><p className="text-xs font-black tracking-[.15em]">MISSION AGNI</p><p className="mt-1 text-[9px] font-semibold tracking-[.16em] text-slate-400">OWNER CONSOLE</p></div>
            <button onClick={() => setMobileMenu(false)} className="ml-auto rounded-lg px-2 py-1 text-slate-400 lg:hidden" aria-label="Close menu">×</button>
          </div>
          <div className="border-b border-white/10 px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-400/15 text-sm font-bold text-violet-200">VK</div><div><p className="text-xs font-semibold">Workspace Owner</p><p className="mt-1 text-[10px] text-slate-400">Full control · Prototype</p></div><span className="ml-auto h-2 w-2 rounded-full bg-amber-300" /></div></div>
          <nav className="flex-1 overflow-y-auto px-3 py-5">
            {["Workspace", "Manage", "People", "Intelligence", "Security"].map((group) => <div key={group} className="mb-5"><p className="px-3 pb-2 text-[9px] font-bold uppercase tracking-[.18em] text-slate-500">{group}</p>{navigation.filter((item) => item.group === group).map((item) => <button key={item.id} onClick={() => { setSection(item.id); setMobileMenu(false); setNotice(""); }} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${section === item.id ? "bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-950/20" : "text-slate-400 hover:bg-white/[.06] hover:text-white"}`}><span className="w-5 text-center text-base">{item.icon}</span>{item.label}{section === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-slate-900" />}</button>)}</div>)}
          </nav>
          <div className="border-t border-white/10 p-4"><a href="/owner-access" className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5">← Owner access gateway</a><p className="mt-3 px-1 text-[9px] text-slate-600">MISSION AGNI · PRIVATE WORKSPACE</p></div>
        </aside>

        {mobileMenu && <button className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" onClick={() => setMobileMenu(false)} aria-label="Close navigation overlay" />}

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
            <div className="flex items-center gap-3"><button onClick={() => setMobileMenu(true)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm lg:hidden" aria-label="Open menu">☰</button><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Mission Agni / Owner</p><h1 className="mt-1 text-base font-semibold tracking-tight">{active.label}</h1></div></div>
            <div className="flex items-center gap-2 sm:gap-3"><span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-700 sm:inline-flex">PREVIEW MODE</span><button onClick={() => setNotice("Live website preview will be connected after the shared content configuration and secure persistence are implemented.")} className="rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50">View site ↗</button><div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">VK</div></div>
          </header>

          <div className="mx-auto max-w-[1440px] p-4 sm:p-7">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3"><div className="flex items-start gap-3"><span className="mt-0.5 text-amber-600">ⓘ</span><div><p className="text-xs font-bold text-amber-900">Frontend prototype · Not connected to live data</p><p className="mt-1 text-[11px] leading-5 text-amber-800">Edits on this screen are temporary local previews. No backend, database, authentication or live website content is being changed.</p></div></div><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold text-amber-800">SAFE MODE</span></div>

            {notice && <div role="status" className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900">{notice}<button onClick={() => setNotice("")} className="float-right ml-3 font-bold">×</button></div>}

            {section === "overview" && <div>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold text-cyan-700">OWNER WORKSPACE</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Good to see you, Owner.</h2><p className="mt-2 max-w-2xl text-sm text-slate-500">Your central place to manage Mission Agni's public experience, content and service operations.</p></div><button onClick={() => setSection("website")} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800">Manage website <span className="ml-2">→</span></button></div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Website status" value="Operational" hint="Display status · prototype" /><Metric label="Service catalogue" value={String(services.length).padStart(2, "0")} hint="Sample entries loaded" /><Metric label="Draft changes" value={published ? "Ready" : "03"} hint={published ? "Local preview marked ready" : "Not published to live site"} /><Metric label="Security" value="Protected" hint="Real authentication pending" /></div>
              <div className="mt-7 grid gap-5 xl:grid-cols-[1.35fr_.65fr]"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Workspace modules</h3><p className="mt-1 text-xs text-slate-500">Jump directly into an owner control area.</p></div><span className="text-[10px] font-semibold text-slate-400">10 MODULES</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{navigation.filter((item) => item.id !== "overview").map((item) => <button key={item.id} onClick={() => setSection(item.id)} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-cyan-200 hover:bg-cyan-50/40"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg text-slate-700 group-hover:bg-cyan-100">{item.icon}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{item.label}</span><span className="mt-1 block text-[10px] text-slate-400">Open management view</span></span><span className="text-slate-300">→</span></button>)}</div></div><div className="rounded-2xl bg-[#101827] p-5 text-white shadow-sm sm:p-6"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-cyan-200">Owner principle</p><h3 className="mt-4 text-xl font-semibold leading-snug">You control the experience.<br /><span className="text-cyan-200">Code stays protected.</span></h3><p className="mt-3 text-xs leading-6 text-slate-400">Manage words, banners, catalogue entries and availability here. Layout, application logic and backend security remain developer-controlled.</p><div className="mt-6 rounded-xl border border-white/10 bg-white/[.04] p-3"><p className="text-[10px] font-semibold text-slate-300">SAFE CHANGE FLOW</p><p className="mt-2 text-xs text-slate-400">Draft <span className="mx-1 text-cyan-200">→</span> Preview <span className="mx-1 text-cyan-200">→</span> Publish</p></div></div></div>
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-sm font-semibold">Service overview</h3><div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{services.map((service) => <div key={service.name} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3"><div className="min-w-0"><p className="truncate text-xs font-semibold">{service.name}</p><p className="mt-1 text-[10px] text-slate-400">{service.category}</p></div><span className="shrink-0 rounded-full bg-white px-2 py-1 text-[9px] font-semibold text-slate-600 ring-1 ring-slate-200">{service.status}</span></div>)}</div></div>
            </div>}

            {section === "website" && <div className="max-w-4xl"><div className="mb-6"><h2 className="text-xl font-semibold">Public website content</h2><p className="mt-1 text-xs text-slate-500">Edit text and brand messaging without changing page layout or code.</p></div><div className="grid gap-5 lg:grid-cols-[1fr_.85fr]"><div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><label className="block"><span className="text-xs font-semibold">Website title</span><input value={siteTitle} onChange={(e) => {setSiteTitle(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /></label><label className="block"><span className="text-xs font-semibold">Logo text / monogram</span><input value={logoText} maxLength={5} onChange={(e) => {setLogoText(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /><span className="mt-1 block text-[10px] text-slate-400">Text mark only; image/logo uploads are not connected.</span></label><label className="block"><span className="text-xs font-semibold">Website description</span><textarea value={siteDescription} onChange={(e) => {setSiteDescription(e.target.value);setPublished(false);}} rows={4} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-cyan-500" /></label><label className="block"><span className="text-xs font-semibold">Homepage banner headline</span><input value={banner} onChange={(e) => {setBanner(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /></label><label className="block"><span className="text-xs font-semibold">Primary button label</span><input value={ctaText} onChange={(e) => {setCtaText(e.target.value);setPublished(false);}} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-cyan-500" /></label><div className="flex flex-wrap gap-2 pt-2"><button onClick={() => setNotice("Draft saved only in this browser session. Persistent saving will be added after secure configuration storage is reviewed.")} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700">Save draft</button><button onClick={publishDraft} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Preview & prepare publish</button></div></div><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-xs font-bold">LIVE CONTENT PREVIEW</p><span className="rounded-full bg-cyan-50 px-2 py-1 text-[9px] font-bold text-cyan-800">LOCAL ONLY</span></div><div className="mt-4 overflow-hidden rounded-xl border border-slate-100"><div className="bg-[#101827] p-4 text-white"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-300 text-[10px] font-black text-slate-950">{logoText || "A."}</span><p className="text-[9px] font-black tracking-[.18em] text-cyan-200">{siteTitle.toUpperCase()}</p></div><h3 className="mt-7 text-xl font-semibold">{banner || "Your headline"}</h3><p className="mt-2 text-xs leading-5 text-slate-300">{siteDescription}</p><div className="mt-5 inline-flex rounded-lg bg-cyan-300 px-3 py-2 text-[10px] font-bold text-slate-950">{ctaText || "Explore ecosystem"} →</div></div></div><p className="mt-4 text-[10px] leading-5 text-slate-400">This is a visual preview only. Publishing to the public website is not connected yet.</p></div></div></div>}

            {section === "navigation" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Navigation & section visibility</h2><p className="mt-1 text-xs text-slate-500">Choose which public menu links and homepage sections should be visible. Page layout and route structure remain code-controlled.</p></div>
              <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Public navigation menu</h3><p className="mt-1 text-[10px] text-slate-500">Show or hide existing menu items.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{publicLinks.filter((item) => item.visible).length} / {publicLinks.length} visible</span></div>
                  <div className="space-y-2">{publicLinks.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-3"><div className="min-w-0"><p className="text-xs font-semibold">{item.label}</p><p className="mt-1 truncate text-[10px] text-slate-400">{item.href}</p></div><button onClick={() => { setPublicLinks((items) => items.map((entry) => entry.id === item.id ? { ...entry, visible: !entry.visible } : entry)); setPublished(false); }} className={`shrink-0 rounded-lg px-3 py-2 text-[10px] font-bold ${item.visible ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.visible ? "Visible" : "Hidden"}</button></div>)}</div>
                  <p className="mt-4 text-[10px] leading-5 text-slate-400">Only visibility is configurable here. Adding new routes, changing destinations or restructuring navigation requires a code review.</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold">Homepage sections</h3><p className="mt-1 text-[10px] text-slate-500">Control visibility of existing content areas.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">{publicSections.filter((item) => item.visible).length} / {publicSections.length} visible</span></div>
                  <div className="space-y-2">{publicSections.map((item) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-3"><div className="min-w-0"><p className="text-xs font-semibold">{item.name}</p><p className="mt-1 text-[10px] leading-4 text-slate-400">{item.description}</p></div><button onClick={() => { setPublicSections((items) => items.map((entry) => entry.id === item.id ? { ...entry, visible: !entry.visible } : entry)); setPublished(false); }} className={`shrink-0 rounded-lg px-3 py-2 text-[10px] font-bold ${item.visible ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.visible ? "Visible" : "Hidden"}</button></div>)}</div>
                  <p className="mt-4 text-[10px] leading-5 text-slate-400">These controls are local previews. Public pages will only reflect changes after a shared configuration and publishing workflow are implemented.</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><strong>Safe publishing boundary:</strong> hiding a menu item here does not revoke access to its route or secure any data. Real access restrictions must be enforced by the server, not by navigation visibility.</div>
              <button onClick={publishDraft} className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Preview visibility changes</button>
            </div>}

            {section === "catalogue" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Content catalogue</h2><p className="mt-1 text-xs text-slate-500">Create and manage public-facing products, services, courses and tools.</p></div><button onClick={() => setShowContentForm((value) => !value)} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">＋ {showContentForm ? "Close form" : "Add content"}</button></div>
              {showContentForm && <div className="mb-5 grid gap-3 rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4 sm:grid-cols-2"><label className="text-xs font-semibold">Content name<input value={contentName} onChange={(e) => setContentName(e.target.value)} placeholder="Enter a name" className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal" /></label><label className="text-xs font-semibold">Type<select value={contentType} onChange={(e) => setContentType(e.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-normal"><option>Product</option><option>Service</option><option>Course</option><option>Tool</option></select></label><label className="text-xs font-semibold sm:col-span-2">Description<textarea value={contentDescription} onChange={(e) => setContentDescription(e.target.value)} rows={2} placeholder="Short public description" className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs font-normal" /></label><div className="flex flex-wrap items-center gap-2 sm:col-span-2"><button onClick={() => { if (!contentName.trim()) { setNotice("Please add a content name first."); return; } if (editingContentId !== null) {
                      setCatalogue((items) => items.map((entry) => entry.id === editingContentId ? { ...entry, name: contentName.trim(), type: contentType, description: contentDescription.trim() } : entry));
                      setNotice("Catalogue item updated in this local preview.");
                    } else {
                      setCatalogue((items) => [...items, { id: Date.now(), name: contentName.trim(), type: contentType, description: contentDescription.trim(), status: "Draft", archived: false, featured: false }]);
                      setNotice("Content added as a local draft. It is not published to the live website.");
                    }
                    setEditingContentId(null); setContentName(""); setContentDescription(""); setShowContentForm(false); }} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Create draft</button><span className="text-[10px] text-slate-500">Local prototype only · no live data changes</span></div></div>}
              <div className="mb-4 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active entries</p><p className="mt-2 text-2xl font-semibold">{catalogue.filter((item) => !item.archived).length}</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Drafts</p><p className="mt-2 text-2xl font-semibold">{catalogue.filter((item) => item.status === "Draft" && !item.archived).length}</p></div><div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Archived</p><p className="mt-2 text-2xl font-semibold">{catalogue.filter((item) => item.archived).length}</p></div></div>
              <div className="space-y-3">{catalogue.map((item) => <div key={item.id} className={`rounded-2xl border border-slate-200 bg-white p-4 ${item.archived ? "opacity-60" : ""}`}><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{item.name}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-600">{item.type}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-800">{item.archived ? "Archived" : item.status}</span>{item.featured && <span className="rounded-full bg-cyan-50 px-2 py-1 text-[9px] font-bold text-cyan-800">FEATURED</span>}</div><p className="mt-2 text-xs text-slate-500">{item.description || "No description added."}</p></div><div className="flex flex-wrap gap-2">
                    <button onClick={() => { setContentName(item.name); setContentType(item.type); setContentDescription(item.description); setEditingContentId(item.id); setShowContentForm(true); setNotice("Editing this item in the local preview. Save changes to update the preview only."); }} disabled={item.archived} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 disabled:opacity-40">Edit</button>
                    <button onClick={() => { setCatalogue((items) => items.map((entry) => entry.id === item.id ? { ...entry, featured: !entry.featured } : entry)); setPublished(false); }} disabled={item.archived} className={`rounded-lg border px-3 py-2 text-[10px] font-bold disabled:opacity-40 ${item.featured ? "border-cyan-200 bg-cyan-50 text-cyan-800" : "border-slate-200 text-slate-700"}`}>{item.featured ? "★ Featured" : "☆ Feature"}</button>
                    <button onClick={() => { const next = item.status === "Draft" ? "Preview" : item.status === "Preview" ? "Published" : "Draft"; setCatalogue((items) => items.map((entry) => entry.id === item.id ? { ...entry, status: next } : entry)); setNotice(next === "Preview" ? "Preview stage selected. Review the content before publishing." : next === "Published" ? "Marked published in this local prototype only." : "Returned to draft in this local prototype."); }} disabled={item.archived} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 disabled:opacity-40">{item.status === "Draft" ? "Move to preview" : item.status === "Preview" ? "Publish" : "Unpublish"}</button>
                    <button onClick={() => setCatalogue((items) => items.map((entry) => entry.id === item.id ? { ...entry, archived: !entry.archived } : entry))} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700">{item.archived ? "Restore" : "Archive"}</button>
                  </div></div></div>)}</div>
              <p className="mt-5 text-[10px] leading-5 text-slate-400">Lifecycle controls follow Draft → Preview → Published. Featured items are marked for homepage promotion. All controls are interactive in this prototype. Data is temporary and will reset when the page reloads; shared storage and live publishing require a separately reviewed backend implementation.</p>
            </div>}

            {section === "services" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Service availability</h2><p className="mt-1 text-xs text-slate-500">Set the status and public message shown on each service card.</p></div><div className="mb-4 flex flex-wrap gap-2"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services..." className="h-10 min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-cyan-500" /><button onClick={() => {setSearch("");setServices(initialServices);setPublished(false);}} className="rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600">Reset sample data</button></div><div className="space-y-3">{filteredServices.map((service) => {const index = services.findIndex((item) => item.name === service.name);return <div key={service.name} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_220px] sm:items-center"><div className="min-w-0"><p className="text-sm font-semibold">{service.name}</p><p className="mt-1 text-xs text-slate-500">{service.note} · {service.category}</p><label className="mt-3 block text-[10px] font-semibold text-slate-500">Public status message<input value={service.message} onChange={(e) => { setServices((items) => items.map((entry, i) => i === index ? { ...entry, message: e.target.value } : entry)); setPublished(false); }} placeholder="Message shown to visitors" className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700" /></label><label className="mt-2 block text-[10px] font-semibold text-slate-500">Expected launch date (optional)<input type="date" value={service.launchDate} onChange={(e) => { setServices((items) => items.map((entry, i) => i === index ? { ...entry, launchDate: e.target.value } : entry)); setPublished(false); }} className="mt-1 h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-normal text-slate-700" /></label></div><div className="space-y-2"><select value={service.status} onChange={(e) => updateStatus(index, e.target.value as Status)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-cyan-500">{statusOptions.map((status) => <option key={status}>{status}</option>)}</select><p className="text-[10px] text-slate-400">Public status preview only</p></div></div>})}</div><button onClick={publishDraft} className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">Preview status changes</button></div>}

            {section === "team" && <div>
              <div className="mb-6"><h2 className="text-xl font-semibold">Team & role management</h2><p className="mt-1 text-xs text-slate-500">Define the intended module scope for each team role. Owner access is reserved and cannot be reassigned here.</p></div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{name:"Owner / Super Admin",desc:"Full owner control · protected",count:"1",tone:"bg-violet-50 text-violet-800"},{name:"Manager",desc:"Selected management modules",count:"0",tone:"bg-blue-50 text-blue-800"},{name:"Employee",desc:"Limited operational tasks",count:"0",tone:"bg-emerald-50 text-emerald-800"},{name:"Partner",desc:"Partner-approved workspace",count:"0",tone:"bg-amber-50 text-amber-800"}].map((role)=><div key={role.name} className="rounded-2xl border border-slate-200 bg-white p-5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${role.tone}`}>{role.name}</span><p className="mt-5 text-2xl font-semibold">{role.count}</p><p className="mt-1 text-xs text-slate-500">{role.desc}</p></div>)}</div>
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4"><h3 className="text-sm font-semibold">Module access scope</h3><p className="mt-1 text-[10px] text-slate-500">Toggle the intended access scope for each role. This does not grant real permissions yet.</p></div>
                <div className="space-y-3">{[{id:"website",label:"Website content"},{id:"catalogue",label:"Products, services & catalogue"},{id:"services",label:"Service availability"},{id:"campaigns",label:"Campaign intelligence"},{id:"integrations",label:"Private integrations"},{id:"activity",label:"Activity log"},{id:"security",label:"Security center"}].map((module)=><div key={module.id} className="grid gap-2 border-b border-slate-100 pb-3 last:border-0 sm:grid-cols-[1fr_repeat(3,minmax(90px,120px))] sm:items-center"><p className="text-xs font-semibold">{module.label}</p>{(["Manager","Employee","Partner"] as const).map((role)=><label key={role} className="flex items-center gap-2 text-[10px] text-slate-500"><input type="checkbox" checked={rolePermissions[role].includes(module.id)} onChange={(event) => { setRolePermissions((current) => ({ ...current, [role]: event.target.checked ? [...current[role], module.id] : current[role].filter((id) => id !== module.id) })); setPublished(false); }} className="h-4 w-4 rounded border-slate-300 accent-slate-900" />{role}</label>)}</div>)}</div>
                <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full bg-violet-50 px-2.5 py-1 text-[9px] font-bold text-violet-700">Owner: fixed full access</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">Local preview only</span></div>
              </div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-6 text-amber-900">Security rule: these selections are a planning preview, not access control. The backend must enforce every role, module and action permission. Owner cannot be deleted or demoted by another role.</div>
              <button onClick={() => setNotice("Team invitations are disabled in prototype mode. A trusted developer must provision the first Owner identity and implement server-enforced role permissions before team accounts are enabled.")} className="mt-5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">＋ Invite team member</button>
            </div>}

            {section === "integrations" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Private integrations</h2><p className="mt-1 text-xs text-slate-500">Owner-only overview for connected advertising and platform accounts.</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-4 flex items-center justify-between"><p className="text-xs font-semibold">Connected platform accounts</p><span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">DEMO DATA</span></div>{["Meta Business","Google Ads","LinkedIn Campaign Manager","TikTok Ads"].map((name,i)=><div key={name} className="flex items-center justify-between border-t border-slate-100 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold">{["M","G","in","T"][i]}</span><div><p className="text-xs font-semibold">{name}</p><p className="mt-1 text-[10px] text-slate-400">Private owner connection</p></div></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-semibold text-slate-500">Not connected</span></div>)}</div><p className="mt-4 text-[11px] leading-5 text-slate-500">Account IDs, tokens and private credentials must never appear in public pages. Connector actions are intentionally not enabled in this UI prototype.</p></div>}

            {section === "campaigns" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Campaign intelligence</h2><p className="mt-1 text-xs text-slate-500">Owner view for campaign analytics and connected platform research.</p></div><div className="grid gap-3 sm:grid-cols-3"><Metric label="Ad platforms" value="04" hint="Potential integrations" /><Metric label="Campaigns" value="—" hint="Awaiting account connection" /><Metric label="Performance data" value="—" hint="No live data loaded" /></div><div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6"><div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50"><div className="text-center"><p className="text-sm font-semibold text-slate-700">Campaign analytics workspace</p><p className="mt-2 text-xs text-slate-400">Connect approved accounts to view performance trends.</p></div></div><button onClick={() => setNotice("Campaign connectors are not enabled in this prototype. Existing campaign management routes and backend remain untouched.")} className="mt-4 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700">Integration setup information</button></div></div>}

            {section === "activity" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Activity & audit log</h2><p className="mt-1 text-xs text-slate-500">Audit trail layout preview. No real access events are collected yet.</p></div><div className="overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="grid grid-cols-[1fr_auto] gap-3 border-b border-slate-100 px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400"><span>Event</span><span>Status</span></div>{[{event:"Owner access gateway prototype created",time:"Development milestone"},{event:"Admin console interface initialized",time:"Current workspace"},{event:"Backend authentication",time:"Pending developer implementation"},{event:"Public content publishing",time:"Pending shared configuration"}].map((item)=><div key={item.event} className="flex items-center justify-between gap-3 border-b border-slate-50 px-4 py-4 last:border-0"><div><p className="text-xs font-semibold">{item.event}</p><p className="mt-1 text-[10px] text-slate-400">{item.time}</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">Preview</span></div>)}</div></div>}

            {section === "history" && <div>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-semibold">Version history & rollback</h2><p className="mt-1 text-xs text-slate-500">Create checkpoints of your current owner workspace and restore an earlier version.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-[9px] font-bold text-amber-800">SESSION ONLY</span></div>
              <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="text-sm font-semibold">Create a checkpoint</h3><p className="mt-1 text-[10px] leading-5 text-slate-500">A checkpoint captures website text, catalogue, service messages, menu visibility, homepage sections and role-scope selections.</p><div className="mt-4 flex flex-col gap-2 sm:flex-row"><input value={versionLabel} onChange={(event) => setVersionLabel(event.target.value)} placeholder="Checkpoint name (optional)" maxLength={60} className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-cyan-500" /><button onClick={createVersion} className="rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white">＋ Create checkpoint</button></div></div>
              <div className="mb-4 grid gap-3 sm:grid-cols-3"><Metric label="Saved checkpoints" value={String(versions.length)} hint="Current browser session" /><Metric label="History limit" value="10" hint="Oldest checkpoint drops first" /><Metric label="Live rollback" value="Disabled" hint="Requires secure persistence" /></div>
              <div className="space-y-3">{[...versions].reverse().map((version, index) => <div key={version.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-semibold">{version.label}</h3>{index === 0 && <span className="rounded-full bg-cyan-50 px-2 py-1 text-[9px] font-bold text-cyan-800">LATEST</span>}</div><p className="mt-1 text-[10px] text-slate-400">{version.createdAt}</p><p className="mt-1 text-[10px] text-slate-500">Includes content, catalogue, navigation, services and role-scope preview.</p></div><button onClick={() => restoreVersion(version)} disabled={index === 0} className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Restore this version</button></div>)}</div>
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">Important: this is an in-memory prototype. Refreshing or leaving the page may clear checkpoints. Production-grade version history needs database persistence, owner authorization, immutable audit records and a reviewed rollback operation.</div>
            </div>}

            {section === "security" && <div><div className="mb-6"><h2 className="text-xl font-semibold">Security center</h2><p className="mt-1 text-xs text-slate-500">Security requirements and implementation readiness.</p></div><div className="space-y-3">{[{title:"Secret key verification",desc:"Server-side only. Never place the key in frontend code or a URL.",status:"Not connected"},{title:"Owner identity allowlist",desc:"Owner email and mobile must be securely provisioned by a trusted setup.",status:"Pending"},{title:"Mobile OTP + Email OTP",desc:"Both factors required before issuing an owner session.",status:"Pending"},{title:"Session protection",desc:"HttpOnly secure cookies, expiry, logout and session rotation.",status:"Pending"},{title:"Rate limits & lockout",desc:"Throttle repeated invalid key and OTP attempts.",status:"Pending"},{title:"Audit and recovery",desc:"Log access events and define secure key rotation/recovery.",status:"Pending"}].map((item)=><div key={item.title} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold">{item.title}</p><p className="mt-1 max-w-2xl text-[11px] leading-5 text-slate-500">{item.desc}</p></div><span className="w-fit shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800">{item.status}</span></div>)}</div><div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-6 text-rose-900">Do not enter a real Secret Key here yet. The owner-access page is a visual prototype; no server-side verification or OTP flow is active.</div></div>}
          </div>
        </section>
      </div>
    </main>
  );
}
