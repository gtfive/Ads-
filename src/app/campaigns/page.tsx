import Link from "next/link";

const campaigns = [
  { id: "summer-sale", name: "Summer Sale", status: "Active", channel: "Search", budget: "$12,000", spend: "$8,420", conversions: 412 },
  { id: "brand-awareness", name: "Brand Awareness", status: "Active", channel: "Social", budget: "$8,500", spend: "$6,190", conversions: 228 },
  { id: "retargeting-q4", name: "Retargeting Q4", status: "Paused", channel: "Display", budget: "$6,000", spend: "$3,860", conversions: 318 },
  { id: "product-launch", name: "Product Launch", status: "Draft", channel: "Video", budget: "$15,000", spend: "$0", conversions: 0 },
];

export default function CampaignsPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-[var(--color-muted)]">ADS</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Campaigns</h1>
        </div>
        <Link href="/campaigns/new" className="rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-strong)]">
          New campaign
        </Link>
      </header>
      <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[#fafbfc] text-[var(--color-muted)]">
              <tr>
                <th className="px-5 py-3 font-medium">Campaign</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Channel</th>
                <th className="px-5 py-3 font-medium">Budget</th>
                <th className="px-5 py-3 font-medium">Spend</th>
                <th className="px-5 py-3 font-medium">Conversions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b border-[var(--color-border)] last:border-0">
                  <td className="px-5 py-4">
                    <Link className="font-semibold hover:text-[var(--color-primary)]" href={`/campaigns/${campaign.id}`}>{campaign.name}</Link>
                  </td>
                  <td className="px-5 py-4"><span className="rounded-full bg-[#edf5f1] px-2.5 py-1 text-xs font-medium text-[var(--color-primary)]">{campaign.status}</span></td>
                  <td className="px-5 py-4 text-[var(--color-muted)]">{campaign.channel}</td>
                  <td className="px-5 py-4">{campaign.budget}</td>
                  <td className="px-5 py-4">{campaign.spend}</td>
                  <td className="px-5 py-4">{campaign.conversions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
