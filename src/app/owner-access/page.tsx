"use client";

export default function OwnerAccessPage() {
  return (
    <main className="min-h-screen bg-[#080d18] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto flex min-h-[80vh] max-w-4xl flex-col justify-center">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-lg font-black text-cyan-200">A.</div>
          <div>
            <p className="text-xs font-black tracking-[.22em] text-cyan-200">MISSION AGNI</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[.16em] text-slate-500">OWNER WORKSPACE PREVIEW</p>
          </div>
        </div>

        <section className="overflow-hidden rounded-[28px] border border-white/10 bg-[#101827] p-7 shadow-2xl shadow-black/30 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.15em] text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Preview workspace
          </div>
          <h1 className="mt-7 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Mission Agni <span className="text-cyan-200">Owner Console</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">
            Open the owner workspace preview to review the current control panel and its interface.
          </p>
          <a
            href="/owner-console"
            className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 sm:w-auto"
          >
            Open Owner Admin Panel <span aria-hidden="true">→</span>
          </a>
          <p className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/10 p-4 text-xs leading-6 text-amber-100">
            Preview mode: owner authentication and access security will be added in a later development phase. Do not use this preview as a protected production admin system.
          </p>
        </section>
        <p className="mt-6 text-center text-[10px] text-slate-700">MISSION AGNI · OWNER CONSOLE · PREVIEW</p>
      </div>
    </main>
  );
}
