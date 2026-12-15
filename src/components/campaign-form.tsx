"use client";

import { useState, type FormEvent } from "react";
import { createCampaignSchema, type CreateCampaignInput } from "@/lib/campaign";

const fieldClass = "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";
const labelClass = "text-xs font-semibold text-slate-700";

export function CampaignForm() {
  const [preview, setPreview] = useState<CreateCampaignInput | null>(null);
  const [error, setError] = useState("");
  const [currency, setCurrency] = useState<"USD" | "EUR" | "GBP" | "INR">("USD");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPreview(null);

    const formData = new FormData(event.currentTarget);
    const result = createCampaignSchema.safeParse({
      name: formData.get("name"),
      objective: formData.get("objective"),
      channel: formData.get("channel"),
      budget: formData.get("budget"),
      currency: formData.get("currency"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate") || undefined,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check the campaign details and try again.");
      return;
    }

    setPreview(result.data);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5"><path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Campaign details</h2>
              <p className="mt-1 text-xs text-slate-500">Set up the basic details for your campaign.</p>
            </div>
          </div>
        </div>

        <div className="space-y-5 px-5 py-6 sm:px-7">
          <div>
            <label htmlFor="name" className={labelClass}>Campaign name <span className="text-rose-600">*</span></label>
            <input id="name" name="name" required minLength={2} maxLength={120} className={fieldClass} placeholder="e.g. Summer collection launch" />
            <p className="mt-1.5 text-[11px] text-slate-400">Choose a name your team will recognize.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="objective" className={labelClass}>Campaign objective</label>
              <select id="objective" name="objective" defaultValue="conversions" className={fieldClass}>
                <option value="conversions">Conversions</option>
                <option value="awareness">Brand awareness</option>
                <option value="traffic">Website traffic</option>
                <option value="engagement">Engagement</option>
              </select>
            </div>
            <div>
              <label htmlFor="channel" className={labelClass}>Campaign channel</label>
              <select id="channel" name="channel" defaultValue="search" className={fieldClass}>
                <option value="search">Search advertising</option>
                <option value="social">Social media</option>
                <option value="display">Display advertising</option>
                <option value="video">Video advertising</option>
              </select>
            </div>
            <div>
              <label htmlFor="budget" className={labelClass}>Total budget <span className="text-rose-600">*</span></label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-[21px] text-sm text-slate-400">{currency === "INR" ? "₹" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$"}</span>
                <input id="budget" name="budget" type="number" min="0" step="0.01" required className={`${fieldClass} pl-7`} placeholder="0.00" />
              </div>
            </div>
          </div>

          <div>
            <p className={labelClass}>Schedule</p>
            <div className="mt-2 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="startDate" className="text-[11px] font-medium text-slate-500">Start date <span className="text-rose-600">*</span></label>
                <input id="startDate" name="startDate" type="date" required className={fieldClass} />
              </div>
              <div>
                <label htmlFor="endDate" className="text-[11px] font-medium text-slate-500">End date <span className="text-slate-400">(optional)</span></label>
                <input id="endDate" name="endDate" type="date" className={fieldClass} />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="currency" className={labelClass}>Budget currency</label>
            <select id="currency" name="currency" value={currency} onChange={(event) => setCurrency(event.target.value as typeof currency)} className={fieldClass}>
              <option value="USD">USD — US Dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="INR">INR — Indian Rupee</option>
            </select>
          </div>

          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">{error}</p>}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-slate-400">Fields marked <span className="text-rose-600">*</span> are required.</p>
            <button type="submit" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
              Preview campaign
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5"><path d="M3 8h10M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </div>
      </form>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5">
          <div className="flex gap-3">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"><path d="M10 2.5 18 17H2L10 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M10 7v4m0 2.5v.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
            <div>
              <h2 className="text-xs font-bold text-amber-900">Preview mode</h2>
              <p className="mt-1.5 text-[11px] leading-5 text-amber-800">Campaign creation is not connected to a backend yet. Your details are only validated in this page and are not saved or published.</p>
            </div>
          </div>
        </div>

        <div aria-live="polite" className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <h2 className="text-sm font-bold text-slate-900">Campaign preview</h2>
          {preview ? (
            <div className="mt-4">
              <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-700">Preview only · not saved</span>
              <h3 className="mt-3 text-sm font-bold text-slate-800">{preview.name}</h3>
              <dl className="mt-4 space-y-3 text-xs">
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Objective</dt><dd className="font-semibold capitalize text-slate-800">{preview.objective}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Channel</dt><dd className="font-semibold capitalize text-slate-800">{preview.channel}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Budget</dt><dd className="font-semibold text-slate-800">{new Intl.NumberFormat(preview.currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency: preview.currency }).format(preview.budget)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate-500">Starts</dt><dd className="font-semibold text-slate-800">{preview.startDate}</dd></div>
                {preview.endDate && <div className="flex justify-between gap-3"><dt className="text-slate-500">Ends</dt><dd className="font-semibold text-slate-800">{preview.endDate}</dd></div>}
              </dl>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5"><rect x="4" y="3" width="12" height="14" rx="2" stroke="currentColor" strokeWidth="1.4" /><path d="M7 7h6M7 10h6M7 13h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </span>
              <p className="mt-3 text-xs font-semibold text-slate-700">Your preview will appear here</p>
              <p className="mt-1 text-[11px] text-slate-500">Fill out the form to review your campaign details.</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
