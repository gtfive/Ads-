export function BackendNotice({
  title = "Backend connection required",
  description = "This interface is ready for the current API contract. The corresponding backend capability is not available yet.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <aside role="note" className="flex gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-4 shadow-[0_6px_18px_rgba(146,64,14,0.04)] sm:px-5">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M10 6v4m0 3h.01M8.3 2.9 1.9 14a1.4 1.4 0 0 0 1.2 2.1h13.8a1.4 1.4 0 0 0 1.2-2.1L11.7 2.9a1.95 1.95 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </span>
      <div className="min-w-0">
        <p className="text-sm font-bold text-amber-950">{title}</p>
        <p className="mt-1 text-xs leading-5 text-amber-900/80">{description}</p>
      </div>
    </aside>
  );
}
