"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const audiences = [
  { number: "01", title: "Small businesses", copy: "Bring your marketing activity, campaign performance and next growth decisions into a clearer workflow.", tags: ["Local businesses", "Growing brands", "Service providers"] },
  { number: "02", title: "Startups & founders", copy: "Move from scattered experiments to a more structured way to plan, launch and learn from campaigns.", tags: ["Early-stage teams", "Solo founders", "New ventures"] },
  { number: "03", title: "Marketing teams", copy: "Get a shared view of campaign work and performance so teams can spend less time switching tools.", tags: ["In-house teams", "Freelancers", "Digital agencies"] },
];

const capabilities = [
  { icon: "↗", title: "Campaign workspace", copy: "Organise campaign work and keep important activity easier to review." },
  { icon: "⌁", title: "Performance insights", copy: "Make sense of key metrics and spot what deserves attention next." },
  { icon: "✳", title: "AI-assisted workflows", copy: "Use AI-powered support to turn marketing questions into practical next steps." },
];

export default function BusinessSolutionsPage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Small business owner");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = encodeURIComponent("Mission Agni business access enquiry");
    const body = encodeURIComponent("Please contact me about Mission Agni.\n\nWork email: " + email.trim() + "\nI am a: " + role);
    window.location.href = "mailto:hello@missionagni.com?subject=" + subject + "&body=" + body;
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-slate-950">
      <section className="relative isolate overflow-hidden bg-[#09172b] text-white">
        <div aria-hidden="true" className="absolute -right-28 -top-40 h-[34rem] w-[34rem] rounded-full border border-orange-300/10" />
        <div aria-hidden="true" className="absolute -right-8 -top-20 h-[25rem] w-[25rem] rounded-full border border-orange-300/10" />
        <div aria-hidden="true" className="absolute -bottom-56 left-[42%] h-[34rem] w-[34rem] rounded-full bg-orange-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:px-12 lg:pb-28 lg:pt-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/20 bg-orange-300/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.2em] text-orange-200"><span className="h-1.5 w-1.5 rounded-full bg-orange-300" /> Mission Agni · Business growth</div>
            <h1 className="mt-7 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-.055em] sm:text-5xl lg:text-[4.4rem]">Make your next growth move with <span className="text-orange-300">more clarity.</span></h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">A focused digital workspace for businesses that want to organise marketing, understand campaign performance and make better-informed growth decisions.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/sign-up" className="inline-flex items-center justify-center rounded-full bg-orange-400 px-7 py-3.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-300">Create your account <span className="ml-2">→</span></Link>
              <Link href="/campaigns/new" className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/[.06] px-7 py-3.5 text-xs font-bold text-white transition hover:bg-white/10">Explore campaign workspace</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[10px] font-medium text-slate-400"><span>Built for practical business workflows</span><span>·</span><span>Start with the tools you need</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-[490px]">
            <div className="rounded-[28px] border border-white/10 bg-white/[.06] p-3 shadow-2xl shadow-black/30 backdrop-blur">
              <div className="rounded-[20px] bg-[#f8fafc] p-5 text-slate-900 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4"><div><p className="text-[9px] font-bold uppercase tracking-[.18em] text-slate-400">Business overview</p><p className="mt-1 text-sm font-extrabold">Growth workspace</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[9px] font-bold text-emerald-700">Workspace preview</span></div>
                <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-500">Campaigns</p><p className="mt-2 text-2xl font-extrabold">01</p><p className="mt-1 text-[9px] text-slate-400">Organise your work</p></div><div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[10px] text-slate-500">Insights</p><p className="mt-2 text-2xl font-extrabold">Clear</p><p className="mt-1 text-[9px] text-slate-400">Understand performance</p></div></div>
                <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between"><p className="text-[11px] font-bold">Your next steps</p><span className="text-[9px] font-semibold text-orange-600">Suggested workflow</span></div><div className="mt-4 space-y-3">{["Set your business goal", "Connect your campaign activity", "Review performance and decide"].map((item, index) => <div key={item} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-lg bg-orange-50 text-[10px] font-extrabold text-orange-700">{index + 1}</span><span className="text-[10px] font-medium text-slate-600">{item}</span></div>)}</div></div>
                <p className="mt-4 text-center text-[9px] text-slate-400">Illustrative workspace · not live customer data</p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 rounded-2xl border border-white/10 bg-[#13243c] px-4 py-3 shadow-xl sm:-left-8"><p className="text-[9px] font-bold uppercase tracking-wider text-orange-200">One clearer direction</p><p className="mt-1 text-[11px] font-semibold text-white">Plan · Measure · Improve</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="max-w-2xl"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-orange-700">Who we serve</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Built around the people doing the work.</h2><p className="mt-4 text-sm leading-7 text-slate-600">Start with the business you are building today. Mission Agni is designed to support practical growth workflows as your needs evolve.</p></div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">{audiences.map((item) => <article key={item.number} className="rounded-[22px] border border-slate-200 bg-white p-6 shadow-[0_10px_35px_rgba(15,23,42,.04)] transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,.08)]"><span className="text-[10px] font-extrabold tracking-[.18em] text-orange-700">{item.number} / AUDIENCE</span><h3 className="mt-5 text-xl font-extrabold tracking-tight">{item.title}</h3><p className="mt-3 min-h-[72px] text-xs leading-6 text-slate-500">{item.copy}</p><div className="mt-5 flex flex-wrap gap-2">{item.tags.map((tag) => <span key={tag} className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-semibold text-slate-600">{tag}</span>)}</div></article>)}</div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20"><div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-orange-700">What you can do</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">The essentials for a smarter workflow.</h2><p className="mt-4 text-sm leading-7 text-slate-600">A connected starting point for planning and understanding your digital marketing activity.</p></div><div className="grid gap-3 sm:grid-cols-3">{capabilities.map((item) => <article key={item.title} className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-50 text-xl font-bold text-orange-700">{item.icon}</span><h3 className="mt-5 text-sm font-extrabold">{item.title}</h3><p className="mt-2 text-[11px] leading-5 text-slate-500">{item.copy}</p></article>)}</div></div></div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_.82fr] lg:items-center lg:px-12 lg:py-20">
        <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-orange-700">Start a conversation</p><h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Tell us what you are trying to grow.</h2><p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">Already know what you need? Create an account and explore the platform. Prefer to talk first? Send a short enquiry and tell us what kind of business you run.</p><Link href="/sign-up" className="mt-7 inline-flex rounded-full bg-[#09172b] px-6 py-3.5 text-xs font-bold text-white transition hover:bg-slate-800">Create a free account →</Link></div>
        <form onSubmit={handleSubmit} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_18px_55px_rgba(15,23,42,.07)] sm:p-8"><h3 className="text-lg font-extrabold">Business enquiry</h3><p className="mt-1 text-xs text-slate-500">A quick introduction is enough to get started.</p><label className="mt-6 block text-xs font-bold text-slate-700">Work email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-normal outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/10" /></label><label className="mt-4 block text-xs font-bold text-slate-700">I am a<select value={role} onChange={(event) => setRole(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-normal outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-400/10"><option>Small business owner</option><option>Startup founder</option><option>Marketing team member</option><option>Freelancer or agency</option><option>Other</option></select></label><button type="submit" className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-orange-400 px-5 text-xs font-extrabold text-slate-950 transition hover:bg-orange-300">Send business enquiry <span className="ml-2">→</span></button><p aria-live="polite" className="mt-3 text-[10px] leading-5 text-slate-400">{submitted ? "Your email app should open with the enquiry details. If it did not, use the create-account option." : "This opens your email app with a pre-filled enquiry. No information is stored on this website."}</p></form>
      </section>

      <footer className="bg-[#09172b] text-white"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12"><div><p className="text-sm font-extrabold tracking-[.18em]">MISSION AGNI</p><p className="mt-2 text-[10px] text-slate-400">Helping businesses plan, measure and improve digital growth.</p></div><div className="flex flex-wrap gap-5 text-[11px] font-semibold text-slate-300"><Link href="/" className="hover:text-orange-300">Home</Link><Link href="/products" className="hover:text-orange-300">Products</Link><Link href="/analytics" className="hover:text-orange-300">Analytics</Link><Link href="/sign-in" className="hover:text-orange-300">Sign in</Link><Link href="/sign-up" className="hover:text-orange-300">Create account</Link></div><p className="text-[10px] text-slate-500">Founder: Vikas Kumar</p></div></footer>
    </main>
  );
}
