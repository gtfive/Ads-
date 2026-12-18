"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BackendNotice } from "@/components/ui/backend-notice";
import { PageHeader } from "@/components/ui/page-header";
import { demoTeamMembers, isDemoDataEnabled } from "@/mocks/demo-enterprise";

export default function OrganizationPage() {
  const [notice, setNotice] = useState("");
  const activeMembers = demoTeamMembers.filter((member) => member.status === "Active").length;

  return (
    <AppShell active="organization">
      <main className="space-y-6">
        <PageHeader title="Team & organization" description="Understand your workspace structure and prepare member access management." />
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            ["Workspace members", String(demoTeamMembers.length), "Illustrative records"],
            ["Active members", String(activeMembers), "Sample status only"],
            ["Access roles", String(new Set(demoTeamMembers.map((member) => member.role)).size), "Role categories shown"],
          ].map(([label, value, detail]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs text-slate-500">{label}</p><p className="mt-3 text-2xl font-semibold text-slate-950">{value}</p><p className="mt-1 text-[10px] text-slate-400">{detail}</p></article>)}
        </section>
        <BackendNotice title="Organization management is preview-only" description="Member invitations, role changes and access revocation require organization authorization APIs. No invitation or permission change is performed here." />
        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">ACCESS DIRECTORY</p><h2 className="mt-1 text-base font-semibold text-slate-950">Workspace members</h2><p className="mt-1 text-[11px] text-slate-400">{isDemoDataEnabled ? "Sample member records" : "No member records available"}</p></div>
              <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-400">Invite unavailable</span>
            </div>
            {demoTeamMembers.length === 0 ? <p className="px-6 py-12 text-center text-xs text-slate-500">No organization data is available.</p> : (
              <div className="divide-y divide-slate-100">
                {demoTeamMembers.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 px-5 py-4 sm:px-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-xs font-bold text-slate-700">{member.name.split(" ").map((part) => part[0]).join("")}</span>
                    <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-900">{member.name}</p><p className="mt-1 truncate text-[11px] text-slate-500">{member.email}</p></div>
                    <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 sm:inline">{member.role}</span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${member.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{member.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">ACCESS REQUEST</p><h2 className="mt-2 text-base font-semibold text-slate-950">Invite a teammate</h2><p className="mt-1 text-xs leading-5 text-slate-500">Prepare an invitation for a person who needs access to this workspace.</p>
            <form onSubmit={(event) => { event.preventDefault(); setNotice("Invitation preview only. The organization invitation API is not connected, so no email has been sent."); }} className="mt-5 space-y-4">
              <div><label htmlFor="inviteEmail" className="text-xs font-semibold text-slate-700">Work email</label><input id="inviteEmail" type="email" required className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" placeholder="name@company.com" /></div>
              <div><label htmlFor="inviteRole" className="text-xs font-semibold text-slate-700">Workspace role</label><select id="inviteRole" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-400"><option>Member</option><option>Admin</option><option>Viewer</option></select></div>
              <button type="submit" className="h-11 w-full rounded-xl bg-slate-950 text-xs font-semibold text-white transition hover:bg-indigo-700">Review invitation <span className="ml-1">→</span></button>
            </form>
            {notice && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-xs leading-5 text-amber-800">{notice}</p>}
          </aside>
        </section>
      </main>
    </AppShell>
  );
}
