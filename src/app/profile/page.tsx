"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";

export default function ProfilePage() {
  const [notice, setNotice] = useState("");
  return (
    <AppShell active="profile">
      <main>
        <PageHeader title="Account and profile" description="Manage personal profile details and account preferences." />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <form onSubmit={(event) => { event.preventDefault(); setNotice("Profile updates require an authenticated profile API."); }} className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-bold text-slate-900">Profile information</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="profileName" className="text-xs font-semibold text-slate-700">Full name</label><input id="profileName" defaultValue="Demo account" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div><label htmlFor="profileEmail" className="text-xs font-semibold text-slate-700">Email</label><input id="profileEmail" type="email" defaultValue="demo@acme.com" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div>
              <div><label htmlFor="timezone" className="text-xs font-semibold text-slate-700">Timezone</label><select id="timezone" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></div>
              <div><label htmlFor="language" className="text-xs font-semibold text-slate-700">Language</label><select id="language" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>English</option></select></div>
            </div>
            {notice && <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{notice}</p>}
            <button type="submit" className="mt-5 h-10 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white">Save changes</button>
          </form>
          <BackendNotice description="Profile updates and secure logout require current-user/session API endpoints." />
        </div>
      </main>
    </AppShell>
  );
}
