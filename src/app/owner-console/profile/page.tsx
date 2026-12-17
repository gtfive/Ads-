"use client";

import Link from "next/link";
import { useState } from "react";

type Preferences = {
  language: string;
  theme: string;
  emailAlerts: boolean;
  inAppAlerts: boolean;
  securityAlerts: boolean;
  productUpdates: boolean;
};

export default function OwnerProfilePage() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [jobTitle, setJobTitle] = useState("Founder & Owner");
  const [preferences, setPreferences] = useState<Preferences>({
    language: "English",
    theme: "System",
    emailAlerts: true,
    inAppAlerts: true,
    securityAlerts: true,
    productUpdates: false,
  });
  const [notice, setNotice] = useState("");

  const updatePreference = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
    setNotice("Preference changed in this preview. Permanent saving is not connected yet.");
  };

  const toggle = (key: "emailAlerts" | "inAppAlerts" | "securityAlerts" | "productUpdates") => (
    <button
      type="button"
      role="switch"
      aria-checked={preferences[key]}
      onClick={() => updatePreference(key, !preferences[key])}
      className={`relative h-6 w-11 rounded-full transition ${preferences[key] ? "bg-slate-950" : "bg-slate-300"}`}
    >
      <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${preferences[key] ? "left-6" : "left-1"}`} />
    </button>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/owner-console" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Back to Owner Console</Link>
        <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-700">Owner workspace · #27</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Owner profile & preferences</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Manage the profile details and workspace preferences associated with the Owner account.</p>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">Preview · Not connected</span>
        </header>

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-950 text-xl font-bold text-white">O</div>
              <div><h2 className="text-base font-semibold">Profile information</h2><p className="mt-1 text-xs text-slate-500">Owner identity details · editable preview</p></div>
            </div>
            <div className="mt-6 space-y-4">
              <label className="block text-xs font-semibold text-slate-600">Display name<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Enter owner display name" maxLength={80} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-cyan-600" /></label>
              <label className="block text-xs font-semibold text-slate-600">Owner email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Registered owner email" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-cyan-600" /><span className="mt-1 block text-[11px] font-normal text-amber-700">Verification status unavailable until owner authentication is connected.</span></label>
              <label className="block text-xs font-semibold text-slate-600">Owner mobile<input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="Registered mobile number" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-cyan-600" /><span className="mt-1 block text-[11px] font-normal text-amber-700">Verification status unavailable until owner authentication is connected.</span></label>
              <label className="block text-xs font-semibold text-slate-600">Workspace title<input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} maxLength={80} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-cyan-600" /></label>
            </div>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-5 text-slate-600">Identity fields are shown as a design preview only. This page does not change the trusted Owner email or phone, and it cannot change the Owner role.</div>
          </section>

          <div className="space-y-5">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-base font-semibold">Workspace preferences</h2>
              <p className="mt-1 text-xs text-slate-500">Personal display and communication preferences.</p>
              <div className="mt-5 space-y-4">
                <label className="block text-xs font-semibold text-slate-600">Language<select value={preferences.language} onChange={(e) => updatePreference("language", e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"><option>English</option><option>हिन्दी</option></select></label>
                <label className="block text-xs font-semibold text-slate-600">Appearance<select value={preferences.theme} onChange={(e) => updatePreference("theme", e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal"><option>System</option><option>Light</option><option>Dark</option></select></label>
              </div>
              <div className="mt-6 space-y-4">
                {([
                  ["emailAlerts", "Email notifications", "Receive workspace updates by email."],
                  ["inAppAlerts", "In-app notifications", "Show alerts inside the Owner Console."],
                  ["securityAlerts", "Security alerts", "Keep important account and access alerts enabled."],
                  ["productUpdates", "Product updates", "Receive non-critical product announcements."],
                ] as const).map(([key, title, detail]) => (
                  <div key={key} className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>{toggle(key)}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-base font-semibold">Account security</h2>
              <p className="mt-1 text-xs text-slate-500">Security controls require a verified server-side Owner session.</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span>Owner role</span><strong>Protected · Owner</strong></div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span>Email + mobile OTP</span><strong className="text-amber-700">Not connected</strong></div>
                <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span>Active sessions</span><strong className="text-amber-700">Unavailable</strong></div>
              </div>
              <p className="mt-4 text-xs leading-5 text-slate-500">Secret keys, OTP values and recovery codes are never displayed or stored on this page. Password, key rotation, session revocation and contact changes must use authenticated server-side flows.</p>
            </section>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="max-w-2xl text-xs leading-5 text-amber-900">Preview mode: changes stay in page memory and disappear when refreshed. Permanent profile storage and preference syncing will be connected only after the existing auth/database audit confirms a safe endpoint.</p>
          <button type="button" onClick={() => setNotice("No changes were sent or saved. Backend persistence is not connected yet.")} className="rounded-xl bg-slate-950 px-5 py-3 text-xs font-bold text-white">Review changes</button>
        </div>
        {notice && <p role="status" className="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600">{notice}</p>}
      </div>
    </main>
  );
}
