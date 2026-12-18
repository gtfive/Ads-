"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const primary = [
  { label: "Business", href: "/business-solutions" },
  { label: "Ads & Campaigns", href: "/analytics" },
  { label: "All Services", href: "/hub" },
  { label: "Products", href: "/products" },
  { label: "Learning Discovery", href: "/learning" },
  { label: "AI Studio", href: "/ai-studio" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "API & Integrations", href: "/integrations" },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Developers", href: "/developers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Help & Support", href: "/support" },
];

const contextual: Record<string, { label: string; href: string }[]> = {
  hub: [{ label: "Service directory", href: "/hub" }, { label: "Products", href: "/products" }, { label: "My account", href: "/profile" }],
  products: [{label:"All products",href:"/products"},{label:"Learning Discovery",href:"/learning"},{label:"AI Studio",href:"/ai-studio"},{label:"AI Assistant",href:"/ai-assistant"}],
  learning: [{label:"Overview",href:"/learning"},{label:"Explore paths",href:"/learning/explore-paths"},{label:"My learning",href:"/learning/my-learning"},{label:"Projects",href:"/learning/projects"},{label:"Skill assessment",href:"/learning/skill-assessment"},{label:"Certificates",href:"/learning/certificates"},{label:"Resources",href:"/learning/resources"}],
  "ai-studio": [{label:"Studio overview",href:"/ai-studio"},{label:"Image tools",href:"/ai-studio/image-tools"},{label:"Video tools",href:"/ai-studio/video-tools"},{label:"Writing",href:"/ai-studio/writing"},{label:"Design",href:"/ai-studio/design"},{label:"My creations",href:"/ai-studio/my-creations"},{label:"Templates",href:"/ai-studio/templates"}],
  "ai-assistant": [{label:"Assistant home",href:"/ai-assistant"},{label:"New conversation",href:"/ai-assistant/new-chat"},{label:"History",href:"/ai-assistant/history"},{label:"Knowledge base",href:"/ai-assistant/knowledge-base"},{label:"Knowledge Engine",href:"/ai-assistant/knowledge-engine"},{label:"Model Studio",href:"/ai-assistant/model-studio"},{label:"Memory Workspace",href:"/ai-assistant/memory-workspace"},{label:"Preferences",href:"/ai-assistant/preferences"}],
  integrations: [{label:"Overview",href:"/integrations"},{label:"API keys",href:"/integrations/api-keys"},{label:"Connected apps",href:"/integrations/connected-apps"},{label:"Webhooks",href:"/integrations/webhooks"},{label:"Documentation",href:"/integrations/documentation"}],
  marketplace: [{label:"Discover",href:"/marketplace"},{label:"AI tools",href:"/marketplace/ai-tools"},{label:"Templates",href:"/marketplace/templates"},{label:"Extensions",href:"/marketplace/extensions"},{label:"My library",href:"/marketplace/my-library"}],
  "business-solutions": [{label:"Overview",href:"/business-solutions"},{label:"For teams",href:"/business-solutions/teams"},{label:"For agencies",href:"/business-solutions/agencies"},{label:"Enterprise",href:"/business-solutions/enterprise"},{label:"Contact sales",href:"/business-solutions/contact-sales"}],
  developers: [{label:"Developer home",href:"/developers"},{label:"Documentation",href:"/developers/documentation"},{label:"API reference",href:"/developers/api-reference"},{label:"SDKs",href:"/developers/sdks"},{label:"Changelog",href:"/developers/changelog"}],
  pricing: [{label:"Plans",href:"/pricing"},{label:"Compare plans",href:"/pricing/compare-plans"},{label:"Billing FAQ",href:"/pricing/billing-faq"}],
  support: [{label:"Help center",href:"/support"},{label:"Getting started",href:"/support/getting-started"},{label:"Contact support",href:"/support/contact"},{label:"System status",href:"/support/system-status"},{label:"FAQs",href:"/support/faqs"}],
};

export function MissionNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const section = pathname.split("/").filter(Boolean)[0] || "home";
  const authRoutes = ["/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/verify-email", "/auth/complete"];
  const privateRoutes = ["/owner-access", "/owner-console"];
  if (pathname === "/" || authRoutes.includes(pathname) || privateRoutes.some((route) => pathname === route || pathname.startsWith(route + "/"))) return null;
  const isAds = section === "ads" || ["campaigns","accounts","analytics","reports","organization","notifications","profile"].includes(section);
  if (isAds) return null;
  const links = contextual[section];
  const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
  return (
    <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-slate-800 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-3 py-2.5 sm:px-6">
        <Link href="/" aria-label="Mission Agni home" className="flex shrink-0 items-center gap-2.5 pr-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-sm font-black text-white shadow-sm">A<span className="text-cyan-300">.</span></span>
          <span className="hidden min-w-0 sm:block"><span className="block text-[12px] font-extrabold tracking-[.12em] text-slate-950">MISSION AGNI</span><span className="mt-0.5 block text-[9px] font-semibold text-slate-400">AI TECHNOLOGY ECOSYSTEM</span></span>
        </Link>
        <div className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex">
          {primary.map((item) => <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-semibold transition ${active(item.href) ? "bg-blue-50 text-blue-800" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>{item.label}</Link>)}
        </div>
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link href="/sign-in" className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700">Sign in</Link>
          <Link href="/sign-up" className="rounded-lg bg-blue-700 px-3 py-2 text-[11px] font-bold text-white hover:bg-blue-800">Sign up</Link>
        </div>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open navigation menu" className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-sm lg:hidden">{open ? "Close" : "Menu"} <span aria-hidden="true">{open ? "×" : "☰"}</span></button>
      </div>
      {open && <nav aria-label="Mobile product navigation" className="grid max-h-[70vh] grid-cols-2 gap-1 overflow-y-auto border-t border-slate-100 p-3 lg:hidden">{primary.map((item) => <Link key={item.href} onClick={() => setOpen(false)} href={item.href} className={`rounded-lg px-3 py-2.5 text-xs font-semibold ${active(item.href) ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>{item.label}</Link>)}<Link onClick={() => setOpen(false)} href="/sign-in" className="rounded-lg border border-slate-200 px-3 py-2.5 text-center text-xs font-bold text-slate-700">Sign in</Link><Link onClick={() => setOpen(false)} href="/sign-up" className="rounded-lg bg-blue-700 px-3 py-2.5 text-center text-xs font-bold text-white">Sign up</Link></nav>}
      {links && <nav aria-label={section + " section navigation"} className="border-t border-slate-100 bg-slate-50/80"><div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 py-2 sm:px-6">{links.map((item) => <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-md px-3 py-2 text-[11px] font-semibold ${active(item.href) ? "bg-white text-blue-800 shadow-sm ring-1 ring-slate-200" : "text-slate-500 hover:bg-white hover:text-slate-900"}`}>{item.label}</Link>)}</div></nav>}
    </div>
  );
}
