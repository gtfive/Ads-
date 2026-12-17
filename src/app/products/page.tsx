"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Product = {
  name: string;
  description: string;
  href: string;
  category: string;
  status: string;
  icon: string;
  featured?: boolean;
};

const products: Product[] = [
  {
    name: "Learning Discovery",
    description: "Explore structured learning paths, practical skills and your personal learning progress.",
    href: "/learning",
    category: "Learning",
    status: "Core focus",
    icon: "✦",
    featured: true,
  },
  {
    name: "Career Discovery",
    description: "Understand your strengths and explore career directions that fit your interests.",
    href: "/career-discovery",
    category: "Learning",
    status: "Interactive experience",
    icon: "◎",
    featured: true,
  },
  {
    name: "Marketing Analytics Intelligence",
    description: "A read-oriented workspace for campaign performance, reporting and marketing insights.",
    href: "/analytics",
    category: "Intelligence",
    status: "Interactive demo",
    icon: "↗",
  },
  {
    name: "AI Studio",
    description: "A planned creative workspace for image, video, writing and design workflows.",
    href: "/ai-studio",
    category: "Creative",
    status: "Planned preview",
    icon: "✧",
  },
  {
    name: "AI Assistant",
    description: "A planned assistant for focused conversations, knowledge and everyday productivity.",
    href: "/ai-assistant",
    category: "Intelligence",
    status: "Planned preview",
    icon: "⌘",
  },
  {
    name: "API & Integrations",
    description: "A future hub for securely connecting approved services and platform capabilities.",
    href: "/integrations",
    category: "Platform",
    status: "Planned preview",
    icon: "⌁",
  },
  {
    name: "Marketplace",
    description: "A future place to discover tools, templates and extensions across the ecosystem.",
    href: "/marketplace",
    category: "Platform",
    status: "Planned preview",
    icon: "◇",
  },
  {
    name: "Business Solutions",
    description: "Digital workspaces planned for teams, agencies and organizations.",
    href: "/business-solutions",
    category: "Business",
    status: "Planned preview",
    icon: "▦",
  },
  {
    name: "Developer Center",
    description: "Future documentation, API references and resources for platform builders.",
    href: "/developers",
    category: "Platform",
    status: "Planned preview",
    icon: "</>",
  },
  {
    name: "Plans & Pricing",
    description: "Review the planned access structure. Pricing and checkout are not published yet.",
    href: "/pricing",
    category: "Business",
    status: "Planned preview",
    icon: "₹",
  },
  {
    name: "Help & Support",
    description: "Find getting-started guidance and learn how support will work across Mission Agni.",
    href: "/support",
    category: "Platform",
    status: "Planned preview",
    icon: "?",
  },
];

const categories = ["All products", "Learning", "Intelligence", "Creative", "Business", "Platform"];

export default function ProductsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All products");

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "All products" || product.category === category;
      const matchesQuery = !normalizedQuery || [product.name, product.description, product.category, product.status]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <main className="min-h-screen bg-[#f5f8ff] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-7">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Mission Agni home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-lg font-black text-white shadow-lg shadow-blue-900/20">✦</span>
            <span className="text-[15px] font-extrabold tracking-tight">Mission Agni</span>
          </Link>
          <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-600 sm:flex">
            <Link href="/" className="hover:text-blue-700">Home</Link>
            <Link href="/learning" className="hover:text-blue-700">Learning</Link>
            <Link href="/career-discovery" className="hover:text-blue-700">Career Discovery</Link>
            <Link href="/analytics" className="hover:text-blue-700">Analytics</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/sign-in" className="rounded-full border border-slate-200 px-4 py-2.5 text-[11px] font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-700">Sign in</Link>
            <Link href="/sign-up" className="hidden rounded-full bg-blue-600 px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-blue-700 sm:inline-flex">Get started</Link>
          </div>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[#071b34]">
        <div className="absolute -right-28 -top-40 -z-10 h-[460px] w-[460px] rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-56 left-1/3 -z-10 h-[420px] w-[420px] rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-300/10 px-3.5 py-2 text-[10px] font-extrabold tracking-[.17em] text-sky-200">THE MISSION AGNI ECOSYSTEM</p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-[-.045em] text-white sm:text-5xl lg:text-6xl">One ecosystem.<br /><span className="text-sky-400">Many ways forward.</span></h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">Discover the digital workspaces being brought together under Mission Agni. Start with learning and career discovery, then explore the wider ecosystem as it grows.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/learning" className="rounded-full bg-blue-600 px-6 py-3 text-xs font-extrabold text-white shadow-lg shadow-blue-950/30 transition hover:-translate-y-0.5 hover:bg-blue-500">Explore Learning <span className="ml-2">→</span></Link>
              <Link href="/career-discovery" className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-xs font-bold text-white transition hover:bg-white/15">Discover your career</Link>
            </div>
          </div>
          <div className="mt-12 grid max-w-2xl grid-cols-3 gap-3 border-t border-white/15 pt-6">
            <div><p className="text-2xl font-extrabold text-white">{products.length}</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">Listed workspaces</p></div>
            <div><p className="text-2xl font-extrabold text-white">02</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">Current focus areas</p></div>
            <div><p className="text-2xl font-extrabold text-white">01</p><p className="mt-1 text-[10px] text-slate-400 sm:text-xs">Analytics demo</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-7 sm:py-16">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-extrabold tracking-[.18em] text-blue-700">EXPLORE THE ECOSYSTEM</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Products & workspaces</h2>
            <p className="mt-2 text-sm text-slate-500">Search and filter the current Mission Agni product directory.</p>
          </div>
          <label className="flex h-12 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm lg:max-w-sm">
            <span aria-hidden="true" className="text-lg text-slate-400">⌕</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." aria-label="Search products" className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
            {query && <button type="button" onClick={() => setQuery("")} className="text-xs font-bold text-slate-400 hover:text-slate-700" aria-label="Clear search">×</button>}
          </label>
        </div>

        <div className="mt-7 flex gap-2 overflow-x-auto pb-2" aria-label="Filter products by category">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item} className={`whitespace-nowrap rounded-full px-4 py-2.5 text-[11px] font-bold transition ${category === item ? "bg-blue-600 text-white shadow-md shadow-blue-600/20" : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700"}`}>
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product, index) => (
            <article key={product.href} className={`group relative flex min-h-[245px] flex-col overflow-hidden rounded-2xl border bg-white p-5 shadow-[0_8px_30px_rgba(15,35,70,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,35,70,.11)] ${product.featured ? "border-blue-200" : "border-slate-200"}`}>
              {product.featured && <div className="absolute right-0 top-0 rounded-bl-xl bg-blue-50 px-3 py-1.5 text-[9px] font-extrabold tracking-wide text-blue-700">CURRENT FOCUS</div>}
              <div className="flex items-start justify-between gap-3">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl text-xl font-bold ${product.featured ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>{product.icon}</span>
                <span className="mt-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[9px] font-semibold text-slate-600">{product.status}</span>
              </div>
              <p className="mt-5 text-[9px] font-extrabold uppercase tracking-[.16em] text-blue-700">{product.category} · {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-base font-extrabold tracking-tight text-slate-900">{product.name}</h3>
              <p className="mt-2 flex-1 text-xs leading-6 text-slate-500">{product.description}</p>
              <Link href={product.href} className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-blue-700 transition group-hover:gap-3 group-hover:text-blue-900">Open workspace <span aria-hidden="true">→</span></Link>
            </article>
          ))}
        </div>

        {visibleProducts.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <p className="text-base font-bold text-slate-800">No matching workspaces</p>
            <p className="mt-2 text-sm text-slate-500">Try another search or choose a different category.</p>
            <button type="button" onClick={() => { setQuery(""); setCategory("All products"); }} className="mt-4 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-700">Reset filters</button>
          </div>
        )}
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div><p className="text-sm font-extrabold">Built to grow as one ecosystem.</p><p className="mt-1 text-xs text-slate-500">Some workspaces are previews; their live services are not connected yet.</p></div>
          <Link href="/" className="text-xs font-bold text-blue-700 hover:text-blue-900">← Back to Mission Agni home</Link>
        </div>
      </section>
    </main>
  );
}
