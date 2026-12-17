"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";

type Enrollment = {
  id: string;
  trackId?: string;
  title?: string;
  trackTitle?: string;
  slug?: string;
  status?: string;
  progressPercent?: number;
  completedLessons?: number;
  totalLessons?: number;
  updatedAt?: string;
};

const navigation = [
  { label: "Dashboard", href: "/learning/my-learning", icon: "⌂" },
  { label: "Explore paths", href: "/learning", icon: "⌕" },
  { label: "My learning", href: "/learning/my-learning", icon: "▣" },
  { label: "Certificates", href: "/learning/certificates", icon: "✧" },
  { label: "Profile", href: "/profile", icon: "◉" },
];


function ProviderLinkedNotice() {
  const searchParams = useSearchParams();
  const provider = searchParams.get("providerLinked");
  if (provider !== "google" && provider !== "facebook") return null;
  return <p role="status" className="mt-3 text-xs text-emerald-700">{provider === "google" ? "Google" : "Facebook"} sign-in is now linked to your Mission Agni account.</p>;
}

export default function MyLearningPage() {
  const [items, setItems] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneNotice, setPhoneNotice] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch("/api/v1/learning/enrollments", { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.message || (response.status === 401 ? "Sign in to view your learning." : "Unable to load your learning."));
      const data = payload?.data ?? payload;
      if (!data || typeof data !== "object") throw new Error("The learning response was empty.");
      setItems(Array.isArray(data) ? data : data?.enrollments ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your learning.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(() => load()); }, [load]);





  function normalizePhone(value: string) { return value.replace(/[\s()-]/g, ""); }

  async function handlePhoneSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPhoneBusy(true);
    setPhoneError("");
    setPhoneNotice("");
    try {
      const response = await fetch("/api/v1/auth/phone/send-otp", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalizePhone(phone) }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Unable to send a verification code.");
      setPhoneOtpSent(true);
      setPhoneNotice("A verification code was sent if the number is eligible. It expires in five minutes.");
    } catch (cause) {
      setPhoneError(cause instanceof Error ? cause.message : "Phone verification is unavailable.");
    } finally {
      setPhoneBusy(false);
    }
  }

  async function handlePhoneLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPhoneBusy(true);
    setPhoneError("");
    setPhoneNotice("");
    try {
      const response = await fetch("/api/v1/auth/phone/link", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalizePhone(phone), otp: phoneOtp.trim() }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Unable to verify this phone number.");
      setPhoneOtp("");
      setPhoneOtpSent(false);
      setPhoneNotice("Phone number verified. You can now sign in with this number.");
    } catch (cause) {
      setPhoneError(cause instanceof Error ? cause.message : "Phone verification is unavailable.");
    } finally {
      setPhoneBusy(false);
    }
  }

  const completed = items.filter((item) => item.status === "completed").length;
  const average = items.length ? Math.round(items.reduce((sum, item) => sum + (item.progressPercent ?? 0), 0) / items.length) : 0;
  const lessonsDone = items.reduce((sum, item) => sum + (item.completedLessons ?? 0), 0);

  return (
    <main className="min-h-[calc(100vh-56px)] bg-[#f4f7fc] text-slate-900">
      <div className="mx-auto grid max-w-[1500px] lg:grid-cols-[238px_minmax(0,1fr)]">
        <aside className="hidden min-h-[calc(100vh-56px)] border-r border-slate-200 bg-white px-5 py-7 lg:block">
          <div className="mb-8 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-lg font-black text-white">✦</span><span className="text-sm font-extrabold">Mission Agni</span></div>
          <p className="mb-3 px-3 text-[9px] font-extrabold tracking-[.18em] text-slate-400">LEARNING SPACE</p>
          <nav className="space-y-1">{navigation.map((item, index) => <Link key={item.label} href={item.href} aria-current={index === 0 ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-semibold ${index === 0 ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}><span className="text-base">{item.icon}</span>{item.label}</Link>)}</nav>
          <div className="mt-10 rounded-2xl bg-[#0b2142] p-4 text-white"><span className="text-xl text-sky-300">✧</span><p className="mt-3 text-xs font-bold">Keep moving forward</p><p className="mt-1 text-[10px] leading-5 text-slate-300">Small steps build strong skills. Continue where you left off.</p><Link href="/learning" className="mt-4 inline-flex text-[10px] font-bold text-sky-300">Explore paths →</Link></div>
        </aside>

        <section className="min-w-0 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div><p className="text-[10px] font-extrabold tracking-[.18em] text-blue-700">LEARNER DASHBOARD</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Good to see you again! <span aria-hidden="true">👋</span></h1><p className="mt-1 text-xs text-slate-500">Keep learning, keep growing. Your journey is in progress.</p></div>
            <div className="flex items-center gap-2"><Link href="/learning" className="rounded-full bg-blue-600 px-4 py-2.5 text-[10px] font-bold text-white hover:bg-blue-700">Explore courses +</Link><button type="button" onClick={() => { setLoading(true); void load(); }} disabled={loading} className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[10px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Refresh</button></div>
          </header>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[{label:"Enrolled courses",value:items.length,icon:"▣",tone:"bg-sky-50 text-sky-700"},{label:"Completed paths",value:completed,icon:"✓",tone:"bg-emerald-50 text-emerald-700"},{label:"Total lessons done",value:lessonsDone,icon:"▤",tone:"bg-blue-50 text-blue-700"},{label:"Average progress",value:average+"%",icon:"◌",tone:"bg-amber-50 text-amber-700"}].map((metric)=><article key={metric.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(20,45,80,.035)]"><div className="flex items-center justify-between"><p className="text-[10px] font-semibold text-slate-500">{metric.label}</p><span className={`grid h-9 w-9 place-items-center rounded-xl text-base ${metric.tone}`}>{metric.icon}</span></div><p className="mt-3 text-2xl font-extrabold tabular-nums">{metric.value}</p></article>)}
          </div>

          {error && <div role="alert" className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900"><p>{error}</p>{error.toLowerCase().includes("sign in") && <Link href="/sign-in" className="mt-2 inline-block font-bold text-blue-700">Sign in →</Link>}</div>}

          <div className="mt-8 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-extrabold">Continue learning</h2><p className="mt-1 text-xs text-slate-500">Pick up where you left off.</p></div><Link href="/learning" className="text-[10px] font-bold text-blue-700">View all paths →</Link></div>
          {loading ? <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Loading your learning…</div> : !error && items.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><span className="text-3xl text-blue-600">✧</span><h3 className="mt-3 text-base font-bold">Your learning journey starts here</h3><p className="mt-2 text-xs text-slate-500">You have not enrolled in a learning path yet. Explore the catalogue to find your first path.</p><Link href="/learning" className="mt-5 inline-flex rounded-full bg-blue-600 px-5 py-3 text-[10px] font-bold text-white">Explore learning paths →</Link></div> : <div className="mt-4 grid gap-4 xl:grid-cols-2">{items.map((item, index) => { const title = item.trackTitle || item.title || "Learning path"; const progress = Math.min(100, Math.max(0, item.progressPercent ?? 0)); const href = item.slug ? `/learning/${encodeURIComponent(item.slug)}` : "/learning"; return <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_5px_22px_rgba(20,45,80,.04)]"><div className={`h-1.5 ${index % 3 === 0 ? "bg-blue-600" : index % 3 === 1 ? "bg-sky-500" : "bg-blue-500"}`} /><div className="p-5"><div className="flex items-start justify-between gap-3"><div><span className="text-[9px] font-extrabold tracking-[.15em] text-blue-700">LEARNING PATH</span><h3 className="mt-2 text-sm font-extrabold">{title}</h3><p className="mt-1 text-[10px] text-slate-500">{item.completedLessons ?? 0} of {item.totalLessons ?? 0} lessons completed</p></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-extrabold text-blue-700">{progress}%</span></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all" style={{width:progress+"%"}} /></div><div className="mt-4 flex items-center justify-between"><span className="text-[10px] font-medium text-slate-400">{item.status === "completed" ? "Completed" : progress > 0 ? "In progress" : "Not started"}</span><Link href={href} className="rounded-full bg-blue-600 px-4 py-2.5 text-[10px] font-bold text-white hover:bg-blue-700">{progress > 0 ? "Continue learning" : "Start learning"} →</Link></div></div></article>;})}</div>}


          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_20px_rgba(20,45,80,.035)] sm:p-6">
            <div className="max-w-2xl">
              <p className="text-[9px] font-extrabold tracking-[.18em] text-blue-700">ACCOUNT SECURITY</p>
              <h2 className="mt-2 text-lg font-extrabold">Enable phone sign-in</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">Verify your mobile number once. After linking, you can use it to sign in with a one-time code.</p>
              <Suspense fallback={null}><ProviderLinkedNotice /></Suspense>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => window.location.replace("/api/v1/auth/oauth/google?intent=link")} className="rounded-xl border border-slate-200 px-3 py-2.5 text-[10px] font-bold text-slate-700 hover:border-blue-300">Link Google sign-in</button>
                <button type="button" onClick={() => window.location.replace("/api/v1/auth/oauth/facebook?intent=link")} className="rounded-xl border border-slate-200 px-3 py-2.5 text-[10px] font-bold text-slate-700 hover:border-blue-300">Link Facebook sign-in</button>
              </div>
              <form onSubmit={phoneOtpSent ? handlePhoneLink : handlePhoneSend} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <label className="block"><span className="text-[10px] font-bold text-slate-600">Mobile number</span><input type="tel" inputMode="tel" autoComplete="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98765 43210" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-500" /></label>
                {phoneOtpSent && <label className="block"><span className="text-[10px] font-bold text-slate-600">Six-digit code</span><input type="text" inputMode="numeric" autoComplete="one-time-code" required maxLength={6} value={phoneOtp} onChange={(event) => setPhoneOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Enter code" className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-blue-500" /></label>}
                <button type="submit" disabled={phoneBusy} className="self-end rounded-xl bg-blue-700 px-4 py-3 text-[10px] font-bold text-white hover:bg-blue-800 disabled:opacity-50">{phoneBusy ? "Please wait…" : phoneOtpSent ? "Verify & link" : "Send code"}</button>
              </form>
              {phoneNotice && <p role="status" className="mt-3 text-xs text-emerald-700">{phoneNotice}</p>}
              {phoneError && <p role="alert" className="mt-3 text-xs text-rose-700">{phoneError}</p>}
              {phoneOtpSent && <button type="button" onClick={() => { setPhoneOtpSent(false); setPhoneOtp(""); setPhoneError(""); }} className="mt-3 text-[10px] font-bold text-blue-700">Change number</button>}
            </div>
          </section>

          <section className="mt-8 rounded-2xl bg-gradient-to-r from-[#0a2143] to-[#123c70] p-6 text-white sm:p-7"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-[9px] font-extrabold tracking-[.18em] text-sky-300">YOUR NEXT MILESTONE</p><h2 className="mt-2 text-xl font-extrabold">Build a little progress every day.</h2><p className="mt-2 max-w-xl text-xs leading-5 text-slate-300">Choose a learning path, complete a lesson and keep your momentum going.</p></div><Link href="/learning" className="rounded-full bg-white px-5 py-3 text-[10px] font-extrabold text-blue-900 hover:bg-sky-100">Find your next path →</Link></div></section>
        </section>
      </div>
    </main>
  );
}
