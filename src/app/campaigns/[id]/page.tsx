import Link from "next/link";
import { Suspense } from "react";

type CampaignDetailPageProps = {
  params: Promise<{ id: string }>;
};

async function CampaignDetailContent({ params }: CampaignDetailPageProps) {
  const { id } = await params;
  const name = id
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/campaigns" className="text-sm text-[var(--color-muted)] hover:text-[var(--color-primary)]">
        Back to campaigns
      </Link>
      <div className="mt-3 flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--color-muted)]">Campaign detail</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{name}</h1>
        </div>
        <button type="button" className="rounded-lg border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold">
          Pause
        </button>
      </div>
      <section className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Campaign metrics">
        {[
          ["Spend", "$8,420"],
          ["Conversions", "412"],
          ["Cost per conversion", "$20.44"],
        ].map(([label, value]) => (
          <article key={label} className="rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-sm">
            <p className="text-sm text-[var(--color-muted)]">{label}</p>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-sm text-[var(--color-muted)]">Loading campaign...</p>
        </main>
      }
    >
      <CampaignDetailContent params={params} />
    </Suspense>
  );
}
