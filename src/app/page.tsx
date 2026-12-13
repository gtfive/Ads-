import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--color-primary)]">ADS</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Campaign overview</h1>
        </div>
        <Link
          href="/campaigns/new"
          className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-strong)]"
        >
          New campaign
        </Link>
      </header>

      <section aria-label="Campaign totals" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Active campaigns", "8", "+2 this month"],
          ["Total spend", "$42,580", "12.4% vs last month"],
          ["Conversions", "1,284", "8.1% vs last month"],
          ["Average CPA", "$33.16", "4.2% improvement"],
        ].map(([label, value, detail]) => (
          <article key={label} className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm">
            <p className="text-sm text-[var(--color-muted)]">{label}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-2 text-xs text-[var(--color-primary)]">{detail}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <article className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Performance</h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">Spend over the last 30 days</p>
            </div>
            <button className="rounded-md border border-[var(--color-border)] px-3 py-2 text-sm" type="button">
              Last 30 days
            </button>
          </div>
          <div className="mt-8 flex h-64 items-end gap-3 border-b border-l border-[var(--color-border)] px-3" aria-label="Illustrative spend chart">
            {[38, 52, 46, 64, 58, 76, 68, 83, 72, 88, 78, 94].map((height, index) => (
              <div key={index} className="flex-1 rounded-t bg-[#91b8a7]" style={{ height: `${height}%` }} aria-hidden="true" />
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Campaign status</h2>
          <div className="mt-5 space-y-4">
            {[
              ["Active", "8", "bg-[#3f8067]"],
              ["Paused", "3", "bg-[#d7a64a]"],
              ["Draft", "2", "bg-[#98a2ad]"],
            ].map(([label, count, color]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
                  <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  {label}
                </span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}
