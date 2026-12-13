"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";
import { demoTeamMembers, isDemoDataEnabled } from "@/mocks/demo-enterprise";

export default function OrganizationPage() {
  const [notice, setNotice] = useState("");

  return (
    <AppShell active="organization">
      <main>
        <PageHeader title="Team and organization" description="Manage workspace members, roles and invitations." />
        <BackendNotice title="Organization APIs missing" description="Member listing, invitations, role updates and removals require organization authorization endpoints." />
        <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div><h2 className="text-sm font-bold text-slate-900">Members</h2><p className="mt-1 text-xs text-slate-500">{isDemoDataEnabled ? `${demoTeamMembers.length} demo members` : "No member data"}</p></div>
              <span className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-400">Invite member</span>
            </div>
            {demoTeamMembers.length === 0 ? (
              <p className="px-6 py-12 text-center text-xs text-slate-500">No organization data is available without a backend connection.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {demoTeamMembers.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 px-5 py-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">{member.name.split(" ").map((part) => part[0]).join("")}</span>
                    <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">{member.name}</p><p className="mt-0.5 truncate text-[11px] text-slate-500">{member.email}</p></div>
                    <span className="hidden rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 sm:inline">{member.role}</span>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${member.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{member.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-bold text-slate-900">Invite member</h2>
            <form onSubmit={(event) => { event.preventDefault(); setNotice("Invitations require the organization invitation API."); }} className="mt-4 space-y-4">
              <div><label htmlFor="inviteEmail" className="text-xs font-semibold text-slate-700">Email address</label><input id="inviteEmail" type="email" required className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" placeholder="name@company.com" /></div>
              <div><label htmlFor="inviteRole" className="text-xs font-semibold text-slate-700">Role</label><select id="inviteRole" className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>Member</option><option>Admin</option><option>Viewer</option></select></div>
              <button type="submit" className="h-10 w-full rounded-lg bg-emerald-700 text-xs font-semibold text-white">Send invitation</button>
            </form>
            {notice && <p role="alert" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{notice}</p>}
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
