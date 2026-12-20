"use client";

import Link from "next/link";
import type { ReactNode } from "react";

type AppShellProps = {
  active:
    | "accounts"
    | "analytics"
    | "reports"
    | "organization"
    | "notifications"
    | "profile";
  children: ReactNode;
};

const productNavigation = [
  { label: "Portal", href: "/" },
  { label: "Learning", href: "/learning" },
  { label: "Marketing Intelligence", href: "/analytics" },
  { label: "AI Studio", href: "/ai-studio" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "Integrations", href: "/integrations" },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Business", href: "/business-solutions" },
  { label: "Developers", href: "/developers" },
  { label: "Pricing", href: "/pricing" },
  { label: "Support", href: "/support" },
] as const;

const navigation = [
  { label: "Intelligence", href: "/analytics", key: "analytics" },
  { label: "Data sources", href: "/accounts", key: "accounts" },
  { label: "Reports", href: "/reports", key: "reports" },
  { label: "Team", href: "/organization", key: "organization" },
  { label: "Notifications", href: "/notifications", key: "notifications" },
] as const;

function BrandMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500 text-white shadow-sm shadow-blue-950/20">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M4 17.5 9.2 12l3.6 3.2L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14.8 7H20v5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function NavIcon({ name }: { name: (typeof navigation)[number]["key"] }) {
  return name === "analytics" ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13.5" y="3.5" width="7" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="13.5" y="10.5" width="7" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3.5 9.5h17M8.5 4.5v15" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function AppShell({ active, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#f3f7fd] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-slate-200 bg-white lg:flex">
        <Link href="/" aria-label="Back to Mission Agni global portal" className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <BrandMark />
          <span className="min-w-0"><span className="block text-[13px] font-extrabold tracking-wide text-slate-900">MISSION AGNI<span className="text-blue-600">.</span></span><span className="mt-0.5 block text-[10px] font-medium text-slate-500">Campaign Intelligence</span></span>
        </Link>

        <div className="px-4 pt-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-sm font-bold text-violet-700">A</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">Marketing workspace</span>
              <span className="mt-0.5 block text-xs text-slate-500">Read-only analytics</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-slate-400">
              <path d="m6 8 4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <nav aria-label="Main navigation" className="mt-8 px-4">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Manage</p>
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold ${
                    isActive
                      ? "bg-blue-50 text-blue-800"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <NavIcon name={item.key} />
                  {item.label}
                  {item.key === "analytics" && (
                    <span className="ml-auto rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-500 ring-1 ring-slate-200">Read only</span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl p-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">AD</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">Your account</span>
              <span className="block truncate text-xs text-slate-500">Account profile</span>
            </span>
            <Link href="/profile" aria-label="Account and profile" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <circle cx="4" cy="10" r="1.4" /><circle cx="10" cy="10" r="1.4" /><circle cx="16" cy="10" r="1.4" />
              </svg>
            </Link>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-[68px] max-w-[1480px] items-center justify-between px-4 sm:px-7 lg:px-9">
            <Link href="/" aria-label="Back to Mission Agni global portal" className="flex items-center gap-2.5 lg:hidden">
              <BrandMark />
              <span className="text-[12px] font-extrabold tracking-wide">MISSION AGNI<span className="text-blue-600">.</span></span>
            </Link>
            <div className="hidden text-sm text-slate-500 lg:block">
              Workspace <span className="px-2 text-slate-300">/</span>
              <span className="font-semibold text-slate-800">
                {{
                  accounts: "Data sources",
                  analytics: "Campaign Intelligence",
                  reports: "Reports",
                  organization: "Team",
                  notifications: "Notifications",
                  profile: "Profile",
                }[active]}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-bold text-blue-800 shadow-sm transition hover:border-blue-300 hover:bg-blue-100"><span aria-hidden="true">←</span> Mission Agni Home</Link>
              <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Read only
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700 lg:hidden">AD</span>
            </div>
          </div>
          <nav aria-label="Mission Agni products" className="flex gap-1 overflow-x-auto border-t border-slate-100 bg-slate-50/80 px-4 py-2 sm:px-7 lg:px-9">
            {productNavigation.map((item) => <Link key={item.href} href={item.href} aria-current={item.href === "/analytics" ? "page" : undefined} className={`whitespace-nowrap rounded-md px-3 py-2 text-[11px] font-semibold ${item.href === "/analytics" ? "bg-blue-100 text-blue-900" : "text-slate-500 hover:bg-white hover:text-slate-900"}`}>{item.label}</Link>)}
          </nav>
          <nav aria-label="Campaign Intelligence navigation" className="flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
            {navigation.map((item) => {
              const isActive = active === item.key;
              return (
                <Link key={item.key} href={item.href} aria-current={isActive ? "page" : undefined} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${isActive ? "bg-blue-50 text-blue-800" : "text-slate-500 hover:bg-slate-50"}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>
        <div className="mx-auto max-w-[1480px] px-4 py-7 pb-24 sm:px-7 sm:py-9 lg:px-9 lg:pb-9">{children}</div>
      </div>
      <nav aria-label="Mobile workspace navigation" className="app-mobile-bottom lg:hidden">
        {navigation.slice(0, 4).map((item) => (
          <Link key={item.key} href={item.href} aria-current={active === item.key ? "page" : undefined} className={`app-mobile-link ${active === item.key ? "is-active" : ""}`}>
            <NavIcon name={item.key} /><span>{item.label === "Intelligence" ? "Insights" : item.label === "Data sources" ? "Sources" : item.label}</span>
          </Link>
        ))}
        <Link href="/profile" aria-current={active === "profile" ? "page" : undefined} className={`app-mobile-link ${active === "profile" ? "is-active" : ""}`}><span className="app-profile-icon">◎</span><span>Account</span></Link>
      </nav>
    </div>
  );
}
