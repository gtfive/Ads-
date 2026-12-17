"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export function LearningDiscoverySearch() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const matchesPrivateShortcut = query.trim().toLowerCase() === "lll";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="relative w-full max-w-[230px] shrink-0">
      <form onSubmit={handleSubmit} role="search" className="flex items-center gap-1.5">
        <label htmlFor="mission-agni-global-search" className="sr-only">Search Mission Agni</label>
        <input
          id="mission-agni-global-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSubmitted(false);
          }}
          placeholder="Search or enter code"
          autoComplete="off"
          className="h-9 min-w-0 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
        />
        <button type="submit" className="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:border-emerald-300 hover:text-emerald-800">
          Search
        </button>
      </form>
      {matchesPrivateShortcut && (
        <div className="absolute right-0 top-11 z-50 w-[min(280px,85vw)] rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <Link
            href="/learning"
            onClick={() => {
              setQuery("");
              setSubmitted(false);
            }}
            className="block rounded-lg px-3 py-3 transition hover:bg-emerald-50"
          >
            <span className="block text-xs font-bold text-slate-900">Learning Discovery</span>
            <span className="mt-1 block text-[11px] text-slate-500">Open private destination</span>
          </Link>
        </div>
      )}
      {submitted && !matchesPrivateShortcut && query.trim() !== "" && (
        <p role="status" className="absolute right-0 top-11 z-50 w-[min(280px,85vw)] rounded-lg border border-slate-200 bg-white p-3 text-[11px] text-slate-500 shadow-lg">
          No matching destination. Try another search.
        </p>
      )}
    </div>
  );
}
