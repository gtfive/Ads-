import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "mission_agni_access";
const REFRESH_COOKIE = "mission_agni_refresh";
const COOKIE_BASE = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
const ALLOWED_TYPES = new Set(["signup", "email", "email_change", "recovery", "invite", "magiclink"]);

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const requestedNext = request.nextUrl.searchParams.get("next") || "/";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/";
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!tokenHash && baseUrl && publishableKey) {
    const nextJson = JSON.stringify(next).replace(/</g, "\\u003c");
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verifying · Mission Agni</title><style>body{font-family:system-ui;background:#f4f7fb;color:#0f172a;display:grid;min-height:100vh;place-items:center;margin:0}.card{background:white;border:1px solid #e2e8f0;border-radius:24px;padding:32px;max-width:420px;margin:20px;box-shadow:0 20px 60px #0f172a12}p{color:#64748b;line-height:1.6}</style></head><body><main class="card"><h2>Mission Agni</h2><p id="status">Verifying your email securely…</p></main><script>
(async()=>{const status=document.getElementById("status");const p=new URLSearchParams(location.hash.slice(1));const error=p.get("error_description");if(error){status.textContent=error;return;}const access_token=p.get("access_token"),refresh_token=p.get("refresh_token");if(!access_token||!refresh_token){status.textContent="The confirmation link is incomplete or expired. Please request a new email.";return;}try{const r=await fetch("/api/v1/auth/session",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({access_token,refresh_token,expires_in:Number(p.get("expires_in")||3600)})});const data=await r.json();if(!r.ok)throw new Error(data.message||"Could not complete verification.");history.replaceState(null,"",location.pathname+location.search);status.textContent="Email verified. Opening your workspace…";location.replace(${nextJson});}catch(e){status.textContent=e.message||"Verification failed. Please try again.";}})();
</script></body></html>`;
    return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  }
  if (!tokenHash || !type || !ALLOWED_TYPES.has(type) || !baseUrl || !publishableKey) {
    return NextResponse.redirect(new URL("/sign-in?authError=verification_failed", request.url));
  }

  try {
    const response = await fetch(`${new URL(baseUrl).origin}/auth/v1/verify`, {
      method: "POST",
      cache: "no-store",
      headers: { apikey: publishableKey, "Content-Type": "application/json" },
      body: JSON.stringify({ token_hash: tokenHash, type }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token || !payload.refresh_token) {
      return NextResponse.redirect(new URL("/sign-in?authError=verification_failed", request.url));
    }

    const destination = NextResponse.redirect(new URL(next, request.url));
    destination.cookies.set(ACCESS_COOKIE, payload.access_token, {
      ...COOKIE_BASE,
      maxAge: Math.max(60, Number(payload.expires_in) || 3600),
    });
    destination.cookies.set(REFRESH_COOKIE, payload.refresh_token, {
      ...COOKIE_BASE,
      maxAge: 60 * 60 * 24 * 60,
    });
    return destination;
  } catch {
    return NextResponse.redirect(new URL("/sign-in?authError=verification_failed", request.url));
  }
}
