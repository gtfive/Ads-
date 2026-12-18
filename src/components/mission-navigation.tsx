"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const items = [
  { label: "Home", short: "Home", href: "/", icon: "home" },
  { label: "Ads & Campaigns", short: "Ads", href: "/campaigns", icon: "target", featured: true },
  { label: "Analytics", short: "Insights", href: "/analytics", icon: "chart" },
  { label: "Services", short: "Services", href: "/hub", icon: "grid" },
  { label: "Workspace", short: "Account", href: "/hub", icon: "user" },
] as const;

const secondary = [
  { label: "Business Solutions", href: "/business-solutions", status: "In development" },
  { label: "AI Tools & Studio", href: "/ai-studio", status: "Preview" },
  { label: "AI Assistant", href: "/ai-assistant", status: "Preview" },
  { label: "API & Integrations", href: "/integrations", status: "Planned" },
  { label: "Learning Discovery", href: "/learning", status: "Later focus" },
  { label: "Products directory", href: "/products", status: "Explore" },
  { label: "Help & Support", href: "/support", status: "Available" },
];

function Icon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "home") return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>;
  if (name === "target") return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="m16.5 7.5 4-4"/></svg>;
  if (name === "chart") return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-7"/></svg>;
  if (name === "grid") return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>;
  if (name === "more") return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>;
}

export function MissionNavigation() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const hiddenRoutes = ["/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/verify-email", "/auth/complete", "/owner-access", "/owner-console"];
  const appRoutes = ["/analytics", "/accounts", "/reports", "/organization", "/notifications", "/profile"];
  if (hiddenRoutes.some((route) => pathname === route || pathname.startsWith(route + "/"))) return null;
  if (appRoutes.some((route) => pathname === route || pathname.startsWith(route + "/"))) return null;

  const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <aside className="mission-desktop-sidebar" aria-label="Mission Agni primary navigation">
        <Link href="/" className="mission-brand">
          <span className="mission-brand-mark">✦</span>
          <span><strong>MISSION AGNI</strong><small>GROW WITH INTELLIGENCE</small></span>
        </Link>
        <div className="mission-sidebar-label">YOUR WORKSPACE</div>
        <nav className="mission-sidebar-links">
          {items.map((item) => (
            <Link key={item.label} href={item.href} aria-current={active(item.href) ? "page" : undefined} className={`mission-sidebar-link ${active(item.href) ? "is-active" : ""} ${item.label === "Ads & Campaigns" ? "is-featured" : ""}`}>
              <span className="mission-nav-icon"><Icon name={item.icon}/></span><span>{item.label}</span>{item.label === "Ads & Campaigns" && <span className="mission-live-dot"/>}
            </Link>
          ))}
        </nav>
        <div className="mission-sidebar-label mission-secondary-label">MORE FROM MISSION AGNI</div>
        <nav className="mission-secondary-links">
          {secondary.map((item) => <Link key={item.href} href={item.href} className="mission-secondary-link"><span>{item.label}</span><small>{item.status}</small></Link>)}
        </nav>
        <div className="mission-sidebar-footer">
          <Link href="/sign-in" className="mission-signin-link">Sign in</Link>
          <Link href="/sign-up" className="mission-signup-link">Create account <span>↗</span></Link>
          <small>Founder-led · Mission Agni</small>
        </div>
      </aside>

      {moreOpen && <div className="mission-mobile-more-panel" role="dialog" aria-label="More Mission Agni sections">
        <div className="flex items-center justify-between px-1 pb-2"><strong className="text-xs text-slate-900">More from Mission Agni</strong><button type="button" onClick={() => setMoreOpen(false)} className="rounded-lg px-3 py-1 text-xs font-bold text-slate-500">Close ×</button></div>
        <div className="grid grid-cols-2 gap-2">{secondary.map((item) => <Link key={item.href} href={item.href} onClick={() => setMoreOpen(false)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700"><span className="block">{item.label}</span><small className="mt-1 block text-[9px] font-medium text-slate-400">{item.status}</small></Link>)}<Link href="/hub" onClick={() => setMoreOpen(false)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700">My Workspace</Link><Link href="/sign-in" onClick={() => setMoreOpen(false)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700">Sign in</Link></div>
      </div>}
      <nav className="mission-mobile-bottom" aria-label="Mobile navigation">
        {items.slice(0, 4).map((item) => (
          <Link key={item.label} href={item.href} aria-current={active(item.href) ? "page" : undefined} className={`mission-mobile-link ${active(item.href) ? "is-active" : ""} ${item.label === "Ads & Campaigns" ? "is-featured" : ""}`}>
            <span className="mission-mobile-icon"><Icon name={item.icon}/></span><span>{item.short}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setMoreOpen(!moreOpen)} aria-expanded={moreOpen} className={`mission-mobile-link ${moreOpen ? "is-active" : ""}`}><span className="mission-mobile-icon"><Icon name="more"/></span><span>More</span></button>
      </nav>
    </>
  );
}
