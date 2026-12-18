"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

const protectedRoots = [
  "/learning", "/career-discovery", "/campaigns", "/accounts", "/analytics",
  "/reports", "/organization", "/notifications", "/ai-studio", "/ai-assistant",
  "/integrations", "/marketplace", "/developers", "/profile",
];

export function ServiceAccessGate() {
  const pathname = usePathname();
  const protectedPath = useMemo(
    () => protectedRoots.some((root) => pathname === root || pathname.startsWith(root + "/")),
    [pathname],
  );
  const [status, setStatus] = useState<{ pathname: string; value: "checking" | "allowed" | "guest" }>({ pathname: "", value: "checking" });
  const state = !protectedPath ? "allowed" : status.pathname === pathname ? status.value : "checking";

  useEffect(() => {
    if (!protectedPath) return;
    let active = true;
    fetch("/api/v1/auth/me", { credentials: "same-origin", cache: "no-store" })
      .then((response) => { if (active) setStatus({ pathname, value: response.ok ? "allowed" : "guest" }); })
      .catch(() => { if (active) setStatus({ pathname, value: "guest" }); });
    return () => { active = false; };
  }, [pathname, protectedPath]);

  if (!protectedPath || state === "allowed") return null;

  const next = encodeURIComponent(pathname);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07182e]/90 px-5 py-10 backdrop-blur-md">
      <section className="w-full max-w-md rounded-3xl border border-white/70 bg-white p-7 text-center shadow-2xl sm:p-9">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-orange-100 text-2xl font-black text-orange-700">✦</span>
        <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[.2em] text-orange-700">Mission Agni · Secure access</p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950">{state === "checking" ? "Checking your access" : "Create your account to continue"}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">{state === "checking" ? "Please wait while we verify your account session." : "You can explore every service in the Hub. Sign up or sign in to open this workspace and use its tools."}</p>
        {state === "guest" && <div className="mt-7 grid grid-cols-2 gap-3"><Link href={`/sign-up?next=${next}`} className="rounded-xl bg-orange-400 px-4 py-3 text-xs font-extrabold text-slate-950 hover:bg-orange-300">Create account</Link><Link href={`/sign-in?next=${next}`} className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50">Sign in</Link></div>}
        <Link href="/hub" className="mt-5 inline-flex text-xs font-semibold text-blue-700 hover:text-blue-900">Back to service directory</Link>
      </section>
    </div>
  );
}
