"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Goal = "employment" | "entrepreneurship" | "freelancing" | "creator_digital_business" | "investing_trading_education" | "research_innovation" | "public_service" | "skilled_trade_services" | "social_impact" | "exploring";
type ContextPayload = {
  primaryGoal?: Goal;
  interestAreas?: string[];
  currentPosition?: string;
  educationLevel?: string;
  weeklyLearningHours?: number | null;
  monthlyLearningBudgetMinor?: number | null;
  deviceAccess?: string;
  internetReliability?: string;
  preferredLanguages?: string[];
  locationRegionCode?: string | null;
  constraints?: string[];
  riskComfort?: string;
  contextVersion?: number;
};

const goals: { value: Goal; label: string }[] = [
  { value: "employment", label: "Employment / job pathway" },
  { value: "entrepreneurship", label: "Apna business / entrepreneurship" },
  { value: "freelancing", label: "Freelancing / independent services" },
  { value: "creator_digital_business", label: "Creator / digital business" },
  { value: "investing_trading_education", label: "Investing / trading education (risk-first)" },
  { value: "research_innovation", label: "Research / innovation" },
  { value: "public_service", label: "Public service" },
  { value: "skilled_trade_services", label: "Skilled trade / services" },
  { value: "social_impact", label: "Social impact" },
  { value: "exploring", label: "Abhi explore kar raha/rahi hoon" },
];

function splitList(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

export default function LearnerContextPage() {
  const [primaryGoal, setPrimaryGoal] = useState("");
  const [interests, setInterests] = useState("");
  const [currentPosition, setCurrentPosition] = useState("unspecified");
  const [educationLevel, setEducationLevel] = useState("");
  const [weeklyHours, setWeeklyHours] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState("");
  const [deviceAccess, setDeviceAccess] = useState("unspecified");
  const [internetReliability, setInternetReliability] = useState("unspecified");
  const [languages, setLanguages] = useState("hi, en");
  const [region, setRegion] = useState("");
  const [constraints, setConstraints] = useState("");
  const [riskComfort, setRiskComfort] = useState("unspecified");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState("");
  const [savedVersion, setSavedVersion] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await fetch("/api/v1/learning/context", { credentials: "same-origin", cache: "no-store" });
        if (response.status === 401) { if (!cancelled) setSignedOut(true); return; }
        if (!response.ok) throw new Error("Saved learner context load nahi ho saka.");
        const payload = await response.json();
        const context = payload.context as ContextPayload | null;
        if (context && !cancelled) {
          setPrimaryGoal(context.primaryGoal ?? "");
          setInterests((context.interestAreas ?? []).join(", "));
          setCurrentPosition(context.currentPosition ?? "unspecified");
          setEducationLevel(context.educationLevel === "unspecified" ? "" : context.educationLevel ?? "");
          setWeeklyHours(context.weeklyLearningHours == null ? "" : String(context.weeklyLearningHours));
          setMonthlyBudget(context.monthlyLearningBudgetMinor == null ? "" : String(context.monthlyLearningBudgetMinor / 100));
          setDeviceAccess(context.deviceAccess ?? "unspecified");
          setInternetReliability(context.internetReliability ?? "unspecified");
          setLanguages((context.preferredLanguages ?? []).join(", "));
          setRegion(context.locationRegionCode ?? "");
          setConstraints((context.constraints ?? []).join(", "));
          setRiskComfort(context.riskComfort ?? "unspecified");
          setSavedVersion(context.contextVersion ?? null);
        }
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Context load nahi ho saka.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  async function save() {
    if (!primaryGoal || !consent || saving) return;
    const hours = weeklyHours.trim() ? Number(weeklyHours) : null;
    const budget = monthlyBudget.trim() ? Number(monthlyBudget) * 100 : null;
    if ((hours !== null && (!Number.isFinite(hours) || hours < 0 || hours > 168)) ||
        (budget !== null && (!Number.isSafeInteger(budget) || budget < 0 || budget > 1000000000000))) {
      setError("Learning hours ya monthly budget valid range mein enter karein.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/v1/learning/context", {
        method: "PUT", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consentToContext: true,
          primaryGoal,
          interestAreas: splitList(interests),
          currentPosition,
          educationLevel: educationLevel.trim() || "unspecified",
          weeklyLearningHours: hours,
          monthlyLearningBudgetMinor: budget,
          currencyCode: "INR",
          deviceAccess,
          internetReliability,
          preferredLanguages: splitList(languages),
          locationRegionCode: region.trim() || null,
          constraints: splitList(constraints),
          riskComfort,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) throw new Error(payload?.error || "Learner context save nahi ho saka.");
      setSavedVersion(payload.context?.contextVersion ?? null);
      setConsent(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Learner context save nahi ho saka.");
    } finally {
      setSaving(false);
    }
  }

  const field = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100";
  const label = "block text-xs font-bold text-slate-700";

  return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#dceaff_0%,_#f7f9fd_42%,_#f3f6fb_100%)] px-4 py-7 text-slate-900 sm:px-8">
    <div className="mx-auto max-w-3xl">
      <Link href="/career-discovery" className="text-sm font-bold text-blue-700">← Career Discovery</Link>
      <section className="mt-5 rounded-[28px] border border-white bg-white p-6 shadow-xl shadow-blue-100/50 sm:p-9">
        <p className="text-xs font-extrabold tracking-[.16em] text-blue-700">MISSION AGNI · LEARNER CONTEXT</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Aapka goal, aapki situation</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">Is optional profile se Mission Agni aise learning aur opportunity paths samajh sakta hai jo aapke goal, available time aur access ke hisaab se relevant hon. Low budget ya mobile-only access ka matlab low ambition nahi hai.</p>
        {loading && <p role="status" className="mt-6 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">Saved context check ho raha hai…</p>}
        {signedOut && <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Is profile ko account ke saath save karne ke liye sign in karein. <Link href="/sign-in?next=%2Fcareer-discovery%2Fcontext" className="font-bold underline">Sign in</Link></div>}
        {!loading && !signedOut && <div className="mt-7 space-y-5">
          <div><label className={label} htmlFor="primary-goal">Aapka primary goal *</label><select id="primary-goal" required value={primaryGoal} onChange={(e) => setPrimaryGoal(e.target.value)} className={field}><option value="">Apna goal chunein</option>{goals.map((goal) => <option key={goal.value} value={goal.value}>{goal.label}</option>)}</select></div>
          <div><label className={label} htmlFor="interests">Interest areas (comma separated, optional)</label><input id="interests" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="AI, design, education, agriculture…" className={field}/></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label} htmlFor="position">Current position</label><select id="position" value={currentPosition} onChange={(e) => setCurrentPosition(e.target.value)} className={field}><option value="unspecified">Prefer not to say / unsure</option><option value="school_student">School student</option><option value="college_student">College student</option><option value="working">Working</option><option value="unemployed">Not currently working</option><option value="self_employed">Self-employed</option><option value="business_owner">Business owner</option><option value="career_break">Career break</option><option value="career_changer">Career changer</option></select></div>
            <div><label className={label} htmlFor="education">Education level (optional)</label><input id="education" value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} maxLength={80} placeholder="e.g. secondary, diploma, graduate" className={field}/></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label} htmlFor="hours">Learning hours per week (optional)</label><input id="hours" type="number" min="0" max="168" step="0.5" value={weeklyHours} onChange={(e) => setWeeklyHours(e.target.value)} placeholder="e.g. 6" className={field}/></div>
            <div><label className={label} htmlFor="budget">Monthly learning budget in ₹ (optional)</label><input id="budget" type="number" min="0" step="1" value={monthlyBudget} onChange={(e) => setMonthlyBudget(e.target.value)} placeholder="Leave blank if unsure" className={field}/></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label} htmlFor="device">Device access</label><select id="device" value={deviceAccess} onChange={(e) => setDeviceAccess(e.target.value)} className={field}><option value="unspecified">Not specified</option><option value="mobile_only">Mobile only</option><option value="computer_access">Computer access</option><option value="shared_device">Shared device</option><option value="none">No regular device</option></select></div>
            <div><label className={label} htmlFor="internet">Internet access</label><select id="internet" value={internetReliability} onChange={(e) => setInternetReliability(e.target.value)} className={field}><option value="unspecified">Not specified</option><option value="reliable">Reliable</option><option value="limited">Limited data/speed</option><option value="intermittent">Intermittent</option><option value="offline_often">Often offline</option></select></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label} htmlFor="languages">Preferred languages (comma separated)</label><input id="languages" value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="hi, en" className={field}/></div>
            <div><label className={label} htmlFor="region">Region code (optional)</label><input id="region" value={region} onChange={(e) => setRegion(e.target.value)} maxLength={32} placeholder="Optional regional code" className={field}/></div>
          </div>
          <div><label className={label} htmlFor="constraints">Learning constraints (comma separated, optional)</label><input id="constraints" value={constraints} onChange={(e) => setConstraints(e.target.value)} placeholder="limited time, shared phone…" className={field}/></div>
          <div><label className={label} htmlFor="risk">Risk comfort (optional)</label><select id="risk" value={riskComfort} onChange={(e) => setRiskComfort(e.target.value)} className={field}><option value="unspecified">Not specified</option><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option></select></div>
          <label className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-slate-800"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-blue-700"/><span>Main apne diye gaye learner context ko Mission Agni par personalised learning aur opportunity suggestions ke liye save karne ki explicit permission deta/deti hoon. Main samajhta/samajhti hoon ki optional fields blank chhod sakta/sakti hoon.</span></label>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{error}</p>}
          {savedVersion !== null && <p role="status" className="text-xs font-semibold text-emerald-700">Context save hai · Version {savedVersion}. Update karne par nayi consent acknowledgement maangi jayegi.</p>}
          <button onClick={save} disabled={!primaryGoal || !consent || saving} className="w-full rounded-full bg-blue-700 px-5 py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Context save ho raha hai…" : "Consent ke saath context save karein"}</button>
          <p className="text-xs leading-5 text-slate-500">Aapka context private account data hai. Budget/time optional hain. Mission Agni ise public profile ya employer ko automatically share nahi karta.</p>
        </div>}
      </section>
    </div>
  </main>;
}
