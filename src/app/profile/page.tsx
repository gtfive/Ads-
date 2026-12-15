"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Profile = { id?: string; name?: string; fullName?: string; email: string; role?: string; createdAt?: string };

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/v1/profile", { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || (response.status === 401 ? "Sign in to view your account." : "Unable to load your profile."));
      const data = payload?.data ?? payload;
      if (!data || typeof data !== "object") throw new Error("The profile response was empty.");
      setProfile(data?.profile ?? data?.user ?? data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function logout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/auth/logout", { method: "POST", credentials: "same-origin" });
      if (!response.ok && response.status !== 204) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.message || "Could not sign out. Please retry.");
      }
      router.replace("/sign-in");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign out.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[70vh] bg-[#f7f8fc] px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-xs font-semibold text-violet-700">← Mission Sky home</Link>
        <p className="mt-6 text-[10px] font-extrabold tracking-[.18em] text-violet-700">ACCOUNT SETTINGS</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Your account</h1>
        <p className="mt-2 text-sm text-slate-500">Review your account information and manage your active session.</p>
        {error && <div role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}{error.toLowerCase().includes("sign in") && <Link href="/sign-in" className="ml-2 font-bold text-violet-700">Sign in →</Link>}</div>}
        {loading ? <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading account…</div> : profile && <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-xl font-bold text-violet-800">{(profile.name || profile.fullName || profile.email || "U").slice(0, 1).toUpperCase()}</span><div><h2 className="text-lg font-semibold">{profile.name || profile.fullName || "Mission Sky member"}</h2><p className="mt-1 text-sm text-slate-500">{profile.email}</p></div></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase text-emerald-700">{profile.role || "Learner"}</span></div><div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2"><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">Account email</p><p className="mt-2 text-sm font-medium">{profile.email}</p></div><div><p className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">Account role</p><p className="mt-2 text-sm font-medium capitalize">{profile.role || "Learner"}</p></div></div><div className="mt-7 flex flex-wrap gap-3"><button type="button" disabled={busy} onClick={() => void logout()} className="rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-50">{busy ? "Signing out…" : "Sign out securely"}</button><Link href="/learning/my-learning" className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">My learning</Link>{profile.role?.toLowerCase() === "admin" && <Link href="/admin/learning" className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-bold text-violet-800 hover:bg-violet-100">Learning management</Link>}</div></section>}
        {!loading && !profile && !error && <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">No account profile is available.</div>}
      </div>
    </main>
  );
}
