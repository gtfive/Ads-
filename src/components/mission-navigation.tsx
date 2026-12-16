"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const primary = [
  { label: "Home", href: "/ads" },
  { label: "Ads Management", href: "/ads" },
  { label: "AI Tools", href: "/ai-tools" },
  { label: "Data Analytics", href: "/analytics" },
  { label: "Business Recommendations", href: "/business-recommendations" },
  { label: "Business Operations", href: "/business-operations" },
  { label: "Learning Discovery", href: "/career-discovery" },
];
const contextual: Record<string, { label: string; href: string }[]> = {
  "career-discovery": [{label:"Start assessment",href:"/career-discovery"},{label:"Learning resources",href:"/learning/resources"},{label:"Explore learning paths",href:"/learning"}],
};

export function MissionNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const section = pathname.split("/").filter(Boolean)[0] || "home";
  const workspaceSections = ["ads","ai-tools","analytics","business-recommendations","business-operations","accounts","reports","organization","notifications","profile"];
  if (workspaceSections.includes(section)) return null;
  const active = (href: string) => href === "/ads" ? pathname === "/" || pathname === "/ads" : pathname === href || pathname.startsWith(href + "/");
  return <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-slate-800 shadow-sm backdrop-blur"><div className="mx-auto flex max-w-[1440px] items-center gap-2 px-3 py-2 sm:px-6"><button type="button" onClick={()=>router.back()} className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold hover:bg-slate-50" aria-label="Go back"><span aria-hidden="true">←</span><span className="hidden sm:inline">Back</span></button><Link href="/ads" className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-700"><span aria-hidden="true">⌂</span> Workspace Home</Link><div className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex">{primary.slice(1).map(item=><Link key={item.href} href={item.href} className={"whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-semibold "+(active(item.href)?"bg-blue-50 text-blue-800":"text-slate-500 hover:bg-slate-50")}>{item.label}</Link>)}</div><button type="button" onClick={()=>setOpen(!open)} aria-expanded={open} aria-label="Open navigation menu" className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold lg:hidden">{open?"Close":"Menu"} <span aria-hidden="true">{open?"×":"☰"}</span></button></div>{open&&<nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1 border-t border-slate-100 p-3 lg:hidden">{primary.map(item=><Link key={item.href} onClick={()=>setOpen(false)} href={item.href} className="rounded-lg bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-700">{item.label}</Link>)}</nav>}{contextual[section]&&<nav aria-label="Learning Discovery navigation" className="border-t border-slate-100 bg-slate-50/80"><div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 py-2 sm:px-6">{contextual[section].map(item=><Link key={item.href} href={item.href} className="whitespace-nowrap rounded-md px-3 py-2 text-[11px] font-semibold text-slate-600 hover:bg-white">{item.label}</Link>)}</div></nav>}</div>;
}
