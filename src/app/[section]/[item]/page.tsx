import Link from "next/link";
import { notFound } from "next/navigation";

export const instant = false;
const pages:Record<string,{title:string;desc:string;features:string[]}>={
"explore-paths":{title:"Explore learning paths",desc:"Structured journeys that connect concepts with practical skills.",features:["AI & automation foundations","Build a SaaS product","Business & communication"]},
"my-learning":{title:"My learning",desc:"A learner dashboard for active paths and milestones.",features:["Continue a learning path","Review milestones","Track learning activity"]},
projects:{title:"Practical projects",desc:"Apply new skills to real-world briefs.",features:["Project briefs","Milestone checklists","Project evidence"]},
"skill-assessment":{title:"Skill assessment",desc:"Check understanding and practical ability.",features:["Knowledge checks","Practical tasks","Skill recommendations"]},
certificates:{title:"Certificates",desc:"View earned certificates and achievements.",features:["Achievement records","Certificate verification","Shareable skill profile"]},
resources:{title:"Learning resources",desc:"A curated library of supporting material.",features:["Guides and reading lists","Practice resources","Recommended tools"]},
"image-tools":{title:"AI image tools",desc:"Image creation and editing workflows.",features:["Text-to-image","Image editing","Saved outputs"]},
"video-tools":{title:"AI video tools",desc:"Short-form video planning and production.",features:["Clip planning","Shot development","Video library"]},
writing:{title:"AI Writing",desc:"A workspace for drafting and content organization.",features:["Drafting and rewriting","Content outlines","Saved documents"]},
design:{title:"AI Design",desc:"Explore layouts and reusable brand assets.",features:["Layout concepts","Brand assets","Design templates"]},
"my-creations":{title:"My Creations",desc:"Organize work created across AI Studio.",features:["Recent creations","Folders and collections","Export history"]},
templates:{title:"Templates",desc:"Reusable starting points for creative tasks.",features:["Social content","Business documents","Creative projects"]},
"new-chat":{title:"New conversation",desc:"A focused starting point for AI sessions.",features:["Set a goal","Add context later","Save useful outcomes"]},
history:{title:"Conversation history",desc:"A searchable archive of AI sessions.",features:["Search conversations","Organize sessions","Resume previous work"]},
"knowledge-base":{title:"Knowledge base",desc:"Manage approved reference content.",features:["Organize sources","Manage permissions","Reuse knowledge"]},
preferences:{title:"Assistant preferences",desc:"Control assistant and workspace defaults.",features:["Response preferences","Workspace defaults","Privacy controls"]},
"api-keys":{title:"API keys",desc:"Secure API credential management.",features:["Scoped access","Key rotation","Audit history"]},
"connected-apps":{title:"Connected apps",desc:"Review services connected to your workspace.",features:["Connection permissions","Access review","Disconnect controls"]},
webhooks:{title:"Webhooks",desc:"Configure event delivery.",features:["Event subscriptions","Delivery attempts","Retry policies"]},
documentation:{title:"Documentation",desc:"Guides for using and integrating the platform.",features:["Getting started","Authentication","Integration examples"]},
"ai-tools":{title:"AI tools marketplace",desc:"Discover supported AI tools.",features:["Browse workflows","Compare capabilities","Publisher details"]},
extensions:{title:"Extensions",desc:"Discover approved add-ons.",features:["Extension discovery","Permission details","Version information"]},
"my-library":{title:"My library",desc:"Manage saved and installed items.",features:["Saved items","Installed extensions","Updates"]},
teams:{title:"Solutions for teams",desc:"Shared workspaces and collaboration.",features:["Team workspaces","Roles and permissions","Shared workspace overview"]},
agencies:{title:"Solutions for agencies",desc:"Multi-client workflows for service providers.",features:["Client workspaces","Delivery tracking","Team collaboration"]},
enterprise:{title:"Enterprise solutions",desc:"Organization-level requirements and controls.",features:["Governance","Security review","Deployment options"]},
"contact-sales":{title:"Contact sales",desc:"Business enquiries and product discussions.",features:["Organization profile","Use-case details","Product discussion"]},
"api-reference":{title:"API reference",desc:"Technical reference for endpoints and schemas.",features:["Endpoint catalog","Request examples","Error handling"]},
sdks:{title:"SDKs and libraries",desc:"Language libraries and implementation examples.",features:["Language support","Install guides","Code examples"]},
changelog:{title:"Platform changelog",desc:"Product changes, improvements and releases.",features:["New features","Improvements","Fixes and deprecations"]},
plans:{title:"Plans",desc:"Plan details after usage limits are finalized.",features:["Free access scope","Paid capabilities","Fair-use limits"]},
"compare-plans":{title:"Compare plans",desc:"Compare features and limits before checkout launches.",features:["Feature availability","Usage limits","Support levels"]},
"billing-faq":{title:"Billing FAQ",desc:"Billing terms and account controls.",features:["Renewals","Invoices and taxes","Billing support"]},
"getting-started":{title:"Getting started",desc:"A guided introduction to Mission Sky.",features:["Explore workspaces","Understand preview labels","Find help"]},
contact:{title:"Contact support",desc:"Support request workflow is planned.",features:["Select product area","Describe the issue","Attach relevant details"]},
"system-status":{title:"System status",desc:"Live monitoring will be added after production services connect.",features:["Service availability","Incident history","Maintenance notices"]},
faqs:{title:"Frequently asked questions",desc:"Answers about products, accounts and access.",features:["Product access","Accounts and security","Plans and support"]}
};

const allowedItems: Record<string, string[]> = {
  learning: ["explore-paths", "my-learning", "projects", "skill-assessment", "certificates", "resources"],
  "ai-studio": ["image-tools", "video-tools", "writing", "design", "my-creations", "templates"],
  "ai-assistant": ["new-chat", "history", "knowledge-base", "knowledge-engine", "model-studio", "memory-workspace", "preferences"],
  integrations: ["api-keys", "connected-apps", "webhooks", "documentation"],
  marketplace: ["ai-tools", "templates", "extensions", "my-library"],
  "business-solutions": ["teams", "agencies", "enterprise", "contact-sales"],
  developers: ["documentation", "api-reference", "sdks", "changelog"],
  pricing: ["plans", "compare-plans", "billing-faq"],
  support: ["getting-started", "contact", "system-status", "faqs"],
};
export default async function WorkspaceItemPage({params}:{params:Promise<{section:string;item:string}>}){const {section,item}=await params;const p=pages[item];if(!p || !allowedItems[section]?.includes(item)) notFound();return <main className="min-h-screen bg-[#f7f8fc] px-4 py-12 text-slate-900 sm:px-8"><div className="mx-auto max-w-5xl"><Link href={"/"+section} className="text-xs font-bold text-violet-700">← Back to {section.replaceAll("-"," ")}</Link><p className="mt-9 text-xs font-extrabold tracking-[.2em] text-violet-700">MISSION SKY · WORKSPACE</p><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl font-semibold tracking-tight">{p.title}</h1><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-800">PLANNED PREVIEW</span></div><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500">{p.desc}</p><section className="mt-9 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-sm font-bold">Planned capabilities</h2><div className="mt-5 grid gap-3 sm:grid-cols-2">{p.features.map((f,i)=><div key={f} className="rounded-xl bg-slate-50 p-4 text-sm font-medium"><span className="mr-3 font-bold text-violet-700">0{i+1}</span>{f}</div>)}</div></section><div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5"><p className="text-xs font-bold text-amber-800">NOT ACTIVE YET</p><p className="mt-2 text-sm leading-6 text-amber-900">This page is part of the frontend architecture preview. Live data, account permissions and backend actions will be connected after the interface is reviewed and approved.</p></div></div></main>}