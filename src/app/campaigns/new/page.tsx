import Link from "next/link";

export default function NewCampaignPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/campaigns" className="text-sm text-[var(--color-muted)] hover:text-[var(--color-primary)]">Back to campaigns</Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">New campaign</h1>
      <form className="mt-6 space-y-5 rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm sm:p-6">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium">Campaign name</label>
          <input id="name" name="name" required className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5" placeholder="Enter a descriptive name" />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="objective" className="mb-2 block text-sm font-medium">Objective</label>
            <select id="objective" name="objective" className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5">
              <option>Conversions</option><option>Awareness</option><option>Traffic</option><option>Engagement</option>
            </select>
          </div>
          <div>
            <label htmlFor="budget" className="mb-2 block text-sm font-medium">Budget</label>
            <input id="budget" name="budget" type="number" min="0" step="0.01" required className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5" placeholder="0.00" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="start" className="mb-2 block text-sm font-medium">Start date</label>
            <input id="start" name="start" type="date" required className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5" />
          </div>
          <div>
            <label htmlFor="end" className="mb-2 block text-sm font-medium">End date</label>
            <input id="end" name="end" type="date" className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2.5" />
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-[var(--color-border)] pt-5">
          <Link href="/campaigns" className="rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold">Cancel</Link>
          <button type="submit" className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-strong)]">Create campaign</button>
        </div>
      </form>
    </main>
  );
}
