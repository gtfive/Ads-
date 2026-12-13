export function BackendNotice({
  title = "Backend connection required",
  description = "This interface is ready for the ADS API contract. The corresponding backend endpoint is not implemented in this repository.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div role="note" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
      <p className="text-xs font-bold text-amber-900">{title}</p>
      <p className="mt-1 text-[11px] leading-5 text-amber-800">{description}</p>
    </div>
  );
}
