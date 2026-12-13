"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { demoCampaigns, formatCurrency } from "@/lib/demo-campaigns";

type StatusFilter = "All campaigns" | "Active" | "Paused" | "Draft";

const filters: StatusFilter[] = ["All campaigns", "Active", "Paused", "Draft"];

function StatusPill({ status }: { status: "Active" | "Paused" | "Draft" }) {
  const classes = {
    Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
    Paused: "bg-amber-50 text-amber-700 ring-amber-600/15",
    Draft: "bg-slate-100 text-slate-600 ring-slate-500/10",
  };
  const dot = {
    Active: "bg-emerald-500",
    Paused: "bg-amber-400",
    Draft: "bg-slate-400",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${classes[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status]}`} />
      {status}
    </span>
  );
}

function ChannelMark({ channel }: { channel: string }) {
  const styles: Record<string, string> = {
    Search: "bg-sky-50 text-sky-700",
    Social: "bg-indigo-50 text-indigo-700",
    Display: "bg-orange-50 text-orange-700",
    Video: "bg-rose-50 text-rose-700",
  };
  const initial = channel.slice(0, 1);
  return <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold ${styles[channel]}`}>{initial}</span>;
}

export function CampaignsTable() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All campaigns");

  const visibleCampaigns = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return demoCampaigns.filter((campaign) => {
      const matchesStatus = status === "All campaigns" || campaign.status === status;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        campaign.name.toLowerCase().includes(normalizedQuery) ||
        campaign.channel.toLowerCase().includes(normalizedQuery) ||
        campaign.objective.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesQuery;
    });
  }, [query, status]);

  return (
    <section aria-label="Campaigns list" className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="border-b border-slate-100 px-5 pt-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-5 overflow-x-auto">
            {filters.map((filter) => {
              const isSelected = status === filter;
              const count = filter === "All campaigns" ? demoCampaigns.length : demoCampaigns.filter((campaign) => campaign.status === filter).length;
              return (
                <button
                  type="button"
                  key={filter}
                  aria-pressed={isSelected}
                  onClick={() => setStatus(filter)}
                  className={`relative flex shrink-0 items-center gap-2 pb-3 text-xs font-semibold ${
                    isSelected ? "text-emerald-800" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {filter}
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${isSelected ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>{count}</span>
                  {isSelected && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-emerald-600" />}
                </button>
              );
            })}
          </div>
          <div className="mb-3 flex items-center gap-2 lg:mb-0">
            <label className="relative min-w-0 flex-1 lg:w-[250px] lg:flex-none">
              <span className="sr-only">Search campaigns</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
                <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" />
                <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search campaigns..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/10"
              />
            </label>
          </div>
        </div>
      </div>

      {visibleCampaigns.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.6" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </span>
          <h2 className="mt-4 text-sm font-bold text-slate-900">No campaigns found</h2>
          <p className="mt-1 text-xs text-slate-500">Try another search or clear the selected status.</p>
          <button type="button" onClick={() => { setQuery(""); setStatus("All campaigns"); }} className="mt-4 text-xs font-semibold text-emerald-700 hover:text-emerald-900">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[790px] text-left text-xs">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
                <tr>
                  <th scope="col" className="px-6 py-3.5">Campaign</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5">Objective</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Budget</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Spend</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Conversions</th>
                  <th scope="col" className="px-6 py-3.5">Last updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleCampaigns.map((campaign) => (
                  <tr key={campaign.id} className="group hover:bg-slate-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <ChannelMark channel={campaign.channel} />
                        <div>
                          <Link href={`/campaigns/${campaign.id}`} className="font-semibold text-slate-800 hover:text-emerald-700">{campaign.name}</Link>
                          <p className="mt-0.5 text-[10px] text-slate-400">{campaign.channel}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4"><StatusPill status={campaign.status} /></td>
                    <td className="px-4 py-4 text-slate-500">{campaign.objective}</td>
                    <td className="px-4 py-4 text-right font-medium text-slate-700">{formatCurrency(campaign.budget)}</td>
                    <td className="px-4 py-4 text-right font-medium text-slate-700">{formatCurrency(campaign.spend)}</td>
                    <td className="px-4 py-4 text-right font-medium text-slate-700">{campaign.conversions.toLocaleString("en-US")}</td>
                    <td className="px-6 py-4 text-slate-500">{campaign.updated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="divide-y divide-slate-100 md:hidden">
            {visibleCampaigns.map((campaign) => (
              <li key={campaign.id} className="px-4 py-4">
                <div className="flex items-start gap-3">
                  <ChannelMark channel={campaign.channel} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/campaigns/${campaign.id}`} className="truncate text-sm font-semibold text-slate-800 hover:text-emerald-700">{campaign.name}</Link>
                      <StatusPill status={campaign.status} />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{campaign.channel} · {campaign.objective}</p>
                    <div className="mt-3 flex justify-between text-[11px]">
                      <span className="text-slate-500">Spend <b className="ml-1 font-semibold text-slate-700">{formatCurrency(campaign.spend)}</b></span>
                      <span className="text-slate-500">Conversions <b className="ml-1 font-semibold text-slate-700">{campaign.conversions}</b></span>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500 sm:px-6">
        <span>Showing <strong className="font-semibold text-slate-700">{visibleCampaigns.length}</strong> of {demoCampaigns.length} demo campaigns</span>
        <span className="hidden sm:inline">Data shown for demonstration purposes</span>
      </div>
    </section>
  );
}
