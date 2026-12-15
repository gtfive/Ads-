import Link from "next/link";

export const instant = false;

type WorkspaceItem = [name: string, description: string, href: string, status?: string];

const data: Record<string, { title: string; desc: string; items: WorkspaceItem[]; note: string }> = {
  products: {
    title: "Explore Mission Sky products",
    desc: "A connected ecosystem of focused digital workspaces. Explore each product, understand what it is designed to do, and see its current preview status.",
    note: "This directory is a product roadmap and frontend preview. The Marketing Analytics workspace is an evolving product preview; live data integrations are not connected yet. Other products are previews; their live services and backend connections are not active.",
    items: [
      ["Learning Discovery", "Guided learning, skill paths and practical projects.", "/learning", "Preview"],
      ["Marketing Analytics Intelligence", "Cross-platform marketing analytics, attribution, performance intelligence and reporting.", "/analytics", "Analytics preview"],
      ["AI Studio", "Creative image, video, writing and design workflows.", "/ai-studio", "Planned preview"],
      ["AI Assistant", "Task-focused AI conversations, knowledge and productivity.", "/ai-assistant", "Planned preview"],
      ["API & Integrations", "A future hub for connecting approved external services.", "/integrations", "Planned preview"],
      ["Marketplace", "Discover tools, templates and extensions across the ecosystem.", "/marketplace", "Planned preview"],
      ["Business Solutions", "Digital workspaces designed for teams, agencies and organizations.", "/business-solutions", "Planned preview"],
      ["Developer Center", "Technical documentation and future platform resources.", "/developers", "Planned preview"],
      ["Plans & Pricing", "Understand future access tiers, capabilities and usage limits.", "/pricing", "Planned preview"],
      ["Help & Support", "Guides and support resources for Mission Sky users.", "/support", "Planned preview"],
    ],
  },
  "ai-studio": {
    title: "AI Studio",
    desc: "A creative workspace for AI-assisted production.",
    note: "Creative generation and storage are not connected in this preview.",
    items: [
      ["Image tools", "Image creation and editing workflows.", "/ai-studio/image-tools"],
      ["Video tools", "Short-form video planning and creation.", "/ai-studio/video-tools"],
      ["AI Writing", "Draft and refine content.", "/ai-studio/writing"],
      ["AI Design", "Layouts and brand assets.", "/ai-studio/design"],
      ["My Creations", "Organize saved work.", "/ai-studio/my-creations"],
      ["Templates", "Reusable creative starting points.", "/ai-studio/templates"],
    ],
  },
  "ai-assistant": {
    title: "AI Assistant",
    desc: "A planned assistant workspace for focused conversations and reusable knowledge.",
    note: "Chat services and connected knowledge are not active.",
    items: [
      ["New conversation", "Start a task-focused AI session.", "/ai-assistant/new-chat"],
      ["History", "Search past conversations.", "/ai-assistant/history"],
      ["Knowledge base", "Organize approved reference content.", "/ai-assistant/knowledge-base"],
      ["Knowledge Engine", "Organize and retrieve approved knowledge.", "/ai-assistant/knowledge-engine"],
      ["Model Studio", "Review planned model selection and configuration.", "/ai-assistant/model-studio"],
      ["Memory Workspace", "Review reusable context and privacy controls.", "/ai-assistant/memory-workspace"],
      ["Preferences", "Set assistant defaults.", "/ai-assistant/preferences"],
    ],
  },
  integrations: {
    title: "API & Integrations",
    desc: "A secure hub for connecting Mission Sky with external services.",
    note: "No credentials are generated or stored in this preview.",
    items: [
      ["API keys", "Scoped keys, rotation and access review.", "/integrations/api-keys"],
      ["Connected apps", "Review connected services.", "/integrations/connected-apps"],
      ["Webhooks", "Configure event delivery.", "/integrations/webhooks"],
      ["Documentation", "Integration guides and examples.", "/integrations/documentation"],
    ],
  },
  marketplace: {
    title: "Marketplace",
    desc: "Discover tools, templates and extensions across the ecosystem.",
    note: "Listings, purchases and publisher onboarding are not enabled.",
    items: [
      ["AI tools", "Discover workflow capabilities.", "/marketplace/ai-tools"],
      ["Templates", "Browse reusable workflows.", "/marketplace/templates"],
      ["Extensions", "Explore add-ons.", "/marketplace/extensions"],
      ["My library", "Manage saved items.", "/marketplace/my-library"],
    ],
  },
  "business-solutions": {
    title: "Business Solutions",
    desc: "Digital workspaces for teams, agencies and organizations.",
    note: "Team provisioning and sales workflows are not active.",
    items: [
      ["For teams", "Shared workspaces and roles.", "/business-solutions/teams"],
      ["For agencies", "Multi-client delivery workflows.", "/business-solutions/agencies"],
      ["Enterprise", "Governance and scale requirements.", "/business-solutions/enterprise"],
      ["Contact sales", "Business enquiry information.", "/business-solutions/contact-sales"],
    ],
  },
  developers: {
    title: "Developer Center",
    desc: "Technical resources for building on the Mission Sky platform.",
    note: "Production APIs and developer credentials are not available.",
    items: [
      ["Documentation", "Platform guides and onboarding.", "/developers/documentation"],
      ["API reference", "Endpoint and schema reference.", "/developers/api-reference"],
      ["SDKs", "Language libraries and examples.", "/developers/sdks"],
      ["Changelog", "Product and platform updates.", "/developers/changelog"],
    ],
  },
  pricing: {
    title: "Plans & Pricing",
    desc: "Understand access, capabilities and usage limits.",
    note: "No prices or checkout are published until limits and operating costs are finalized.",
    items: [
      ["Plans", "Free and paid access structure.", "/pricing/plans"],
      ["Compare plans", "Compare features and limits.", "/pricing/compare-plans"],
      ["Billing FAQ", "Renewals, invoices and cancellation.", "/pricing/billing-faq"],
    ],
  },
  support: {
    title: "Help & Support",
    desc: "Guides and support resources for Mission Sky users.",
    note: "Support tickets and live system monitoring are not connected.",
    items: [
      ["Getting started", "Learn to navigate the ecosystem.", "/support/getting-started"],
      ["Contact support", "Understand the support request process.", "/support/contact"],
      ["System status", "Future service availability view.", "/support/system-status"],
      ["FAQs", "Common product and account questions.", "/support/faqs"],
    ],
  },
};

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = data[section];

  if (!page) {
    return (
      <main className="min-h-screen bg-[#f7f8fc] px-6 py-16 text-slate-900">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-700">Mission Sky</p>
          <h1 className="mt-3 text-3xl font-semibold">Page not found</h1>
          <p className="mt-3 text-sm text-slate-500">This workspace route is not available in the current preview.</p>
          <Link className="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white" href="/">Return to Mission Sky Home</Link>
        </div>
      </main>
    );
  }

  const isProductDirectory = section === "products";

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-10 text-slate-900 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-extrabold tracking-[.2em] text-violet-700">MISSION SKY WORKSPACE</p>
          <Link href="/" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-800">← All workspaces</Link>
        </div>
        <div className="mt-5 max-w-3xl">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{page.title}</h1>
          <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">{page.desc}</p>
        </div>

        {isProductDirectory && (
          <div className="mt-7 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3 sm:p-5">
            <div><p className="text-2xl font-semibold">{page.items.length}</p><p className="mt-1 text-xs text-slate-500">Ecosystem workspaces</p></div>
            <div><p className="text-2xl font-semibold">01</p><p className="mt-1 text-xs text-slate-500">Interactive product demo</p></div>
            <div><p className="text-2xl font-semibold">Preview</p><p className="mt-1 text-xs text-slate-500">Current platform stage</p></div>
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {page.items.map(([name, description, href, status], index) => (
            <Link key={href} href={href} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-400">{String(index + 1).padStart(2, "0")} / {isProductDirectory ? "PRODUCT" : "WORKSPACE"}</span>
                {status && <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{status}</span>}
              </div>
              <h2 className="mt-6 text-lg font-semibold transition group-hover:text-violet-800">{name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-violet-700">Open workspace <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-bold text-amber-800">PREVIEW BOUNDARY</p>
          <p className="mt-2 text-sm leading-6 text-amber-900">{page.note}</p>
        </div>
      </div>
    </main>
  );
}
