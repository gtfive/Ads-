import Link from "next/link";

const stages = [
  { number: "01", title: "Plan the campaign", detail: "Define the business goal, target audience, offer, channel and budget before launch." },
  { number: "02", title: "Capture real enquiries", detail: "Connect landing pages and enquiry forms so interested people can enter a structured lead pipeline." },
  { number: "03", title: "Follow up responsibly", detail: "Organize reminders and approved email, SMS or WhatsApp follow-ups for people who have shared their details and consent." },
  { number: "04", title: "Measure outcomes", detail: "Track qualified leads, appointments, sales and cost—not just clicks and impressions." },
];

const capabilities = [
  ["Campaign planning", "Objectives, channel selection, audience and budget planning."],
  ["Lead capture & CRM", "Enquiry records, source attribution, sales stages and follow-up tasks."],
  ["Creative coordination", "Ad copy, creative versions, client feedback and approval status."],
  ["Performance reporting", "Spend, clicks, enquiries, qualified leads, conversions and verified revenue."],
];

export default function CampaignsPage() {
  return (
    <main className="min-h-screen bg-[#f7f9fc] text-slate-900">
      <section className="relative isolate overflow-hidden bg-[#07182f] text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_20%,rgba(37,99,235,.35),transparent_38%),radial-gradient(ellipse_at_10%_100%,rgba(14,165,233,.18),transparent_35%)]" />
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-24">
          <Link href="/" className="text-xs font-semibold text-sky-200 hover:text-white">← Mission Agni home</Link>
          <div className="mt-12 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-[10px] font-extrabold tracking-[.16em] text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> ACTIVE SERVICE · BUSINESS GROWTH</span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.06] tracking-[-.05em] sm:text-5xl lg:text-6xl">Ads that are managed beyond the click.</h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">Mission Agni helps businesses plan and manage campaigns, capture enquiries, organize follow-ups and understand which activity is contributing to real customer outcomes.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/sign-up?role=business&next=%2Fhub" className="rounded-full bg-sky-400 px-6 py-3.5 text-xs font-extrabold text-slate-950 hover:bg-sky-300">Start a business enquiry ↗</Link>
              <Link href="/analytics" className="rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-xs font-bold text-white hover:bg-white/10">View analytics workspace</Link>
            </div>
            <p className="mt-5 text-[10px] leading-5 text-slate-400">No guaranteed sales or ROAS claims. Campaigns and reports will use verified platform and client data.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 lg:py-18">
        <div className="max-w-2xl"><p className="text-[10px] font-extrabold tracking-[.18em] text-blue-700">THE CUSTOMER JOURNEY</p><h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">From campaign setup to customer conversion.</h2><p className="mt-3 text-sm leading-7 text-slate-500">Every stage has a clear owner, record and next action—so enquiries do not disappear after the ad click.</p></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stages.map((stage) => <article key={stage.number} className="rounded-2xl border border-slate-200 bg-white p-5"><span className="text-xs font-black tracking-widest text-blue-600">{stage.number}</span><h3 className="mt-5 text-base font-bold">{stage.title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{stage.detail}</p></article>)}</div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[10px] font-extrabold tracking-[.18em] text-blue-700">SERVICE CAPABILITIES</p><h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">One coordinated marketing workflow.</h2></div><span className="w-fit rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">Mission Agni active service</span></div>
          <div className="mt-7 grid gap-4 md:grid-cols-2">{capabilities.map(([title,detail],index) => <article key={title} className="flex gap-4 rounded-2xl border border-slate-200 p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-xs font-black text-blue-700">0{index+1}</span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{detail}</p></div></article>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="rounded-[26px] bg-[#081b35] p-7 text-white sm:p-10">
          <p className="text-[10px] font-extrabold tracking-[.18em] text-sky-300">LET&apos;S UNDERSTAND YOUR BUSINESS</p>
          <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">Tell us what you sell and what result you need from advertising.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Start with a business account. Our team can understand your goals, current campaigns, lead process and budget before proposing a service.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/sign-up?role=business" className="rounded-full bg-white px-6 py-3.5 text-xs font-extrabold text-slate-950 hover:bg-sky-100">Create business account ↗</Link><Link href="/sign-in" className="rounded-full border border-white/20 px-6 py-3.5 text-xs font-bold text-white hover:bg-white/10">Already have an account?</Link></div>
        </div>
      </section>
    </main>
  );
}
