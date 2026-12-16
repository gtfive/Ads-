"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type WorkspaceKey = "ads" | "ai-tools" | "analytics" | "recommendations" | "operations" | "accounts" | "reports" | "organization" | "notifications" | "profile";
type AppShellProps = { active: WorkspaceKey; children: ReactNode };

const navigation: { label: string; href: string; key: WorkspaceKey; icon: string }[] = [
  { label: "Ads Management", href: "/ads", key: "ads", icon: "▣" },
  { label: "AI Tools", href: "/ai-tools", key: "ai-tools", icon: "✧" },
  { label: "Data Analytics", href: "/analytics", key: "analytics", icon: "▥" },
  { label: "Business Recommendations", href: "/business-recommendations", key: "recommendations", icon: "◈" },
  { label: "Business Operations", href: "/business-operations", key: "operations", icon: "⌘" },
];
const utilities: { label: string; href: string; key: WorkspaceKey }[] = [
  { label: "Ad accounts & integrations", href: "/accounts", key: "accounts" },
  { label: "Reports", href: "/reports", key: "reports" },
  { label: "Team", href: "/organization", key: "organization" },
  { label: "Notifications", href: "/notifications", key: "notifications" },
];

export function AppShell({ active, children }: AppShellProps) {
  const itemClass = (isActive: boolean) => "flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-semibold transition " + (isActive ? "bg-blue-50 text-blue-800 ring-1 ring-blue-100" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900");
  return <div className="min-h-screen bg-[#f3f7fd] text-slate-900">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[270px] flex-col border-r border-slate-200 bg-white lg:flex">
      <Link href="/ads" aria-label="Mission Sky Ads Management" className="flex h-[78px] items-center gap-3 border-b border-slate-100 px-6"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-700 text-xl font-black text-white">✦</span><span><span className="block text-[14px] font-extrabold tracking-wide">MISSION SKY<span className="text-blue-600">.</span></span><span className="mt-0.5 block text-[10px] text-slate-500">AI Business Workspace</span></span></Link>
      <div className="px-4 pt-6"><p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Main workspace</p><nav aria-label="Main workspace" className="space-y-1">{navigation.map(item=><Link key={item.key} href={item.href} aria-current={active===item.key?"page":undefined} className={itemClass(active===item.key)}><span className="w-5 text-center text-base">{item.icon}</span><span className="min-w-0 flex-1">{item.label}</span>{active===item.key&&<span className="h-1.5 w-1.5 rounded-full bg-blue-600"/>}</Link>)}</nav></div>
      <div className="mt-7 border-t border-slate-100 px-4 pt-5"><p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace tools</p><nav aria-label="Workspace tools" className="space-y-1">{utilities.map(item=><Link key={item.key} href={item.href} aria-current={active===item.key?"page":undefined} className={itemClass(active===item.key)}>{item.label}</Link>)}</nav></div>
      <div className="mt-auto border-t border-slate-100 p-4"><Link href="/career-discovery" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-blue-200 hover:bg-blue-50"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">◎</span><span className="min-w-0"><span className="block text-xs font-bold">Learning Discovery</span><span className="mt-1 block text-[10px] text-slate-500">Career & skills assessment</span></span></Link><p className="mt-3 px-2 text-[10px] text-slate-400">Mission Sky · AI Business Management</p></div>
    </aside>
    <div className="lg:pl-[270px]"><header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur"><div className="flex min-h-[64px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-9"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Mission Sky workspace</p><p className="mt-1 truncate text-sm font-bold text-slate-800">{navigation.find(item=>item.key===active)?.label ?? utilities.find(item=>item.key===active)?.label ?? "Account"}</p></div><div className="flex items-center gap-2"><Link href="/career-discovery" className="hidden rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 sm:inline-flex">Learning Discovery</Link><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">Integrations pending</span></div></div><nav aria-label="Mobile workspace navigation" className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 lg:hidden">{navigation.map(item=><Link key={item.key} href={item.href} aria-current={active===item.key?"page":undefined} className={"whitespace-nowrap rounded-lg px-3 py-2 text-[11px] font-semibold "+(active===item.key?"bg-blue-50 text-blue-800":"text-slate-500")}>{item.label}</Link>)}<Link href="/career-discovery" className="whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600">Learning Discovery</Link></nav></header><div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">{children}</div></div>
  </div>;
}
