import { NextRequest, NextResponse } from "next/server";
import { readJsonObject } from "@/lib/request-body";

const ACCESS_COOKIE = "mission_agni_access";
const REFRESH_COOKIE = "mission_agni_refresh";
const COOKIE_BASE = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
const MAX_BODY_BYTES = 64 * 1024;

type AuthPath = "register" | "login" | "email-otp-send" | "email-otp-verify" | "logout" | "me" | "session" | "verify";
type JsonRecord = Record<string, unknown>;
type SupabaseSession = { access_token?: string; refresh_token?: string; expires_in?: number; user?: unknown };

function asSession(value: unknown): SupabaseSession | null {
  if (!value || typeof value !== "object") return null;
  const record = value as JsonRecord;
  return {
    access_token: typeof record.access_token === "string" ? record.access_token : undefined,
    refresh_token: typeof record.refresh_token === "string" ? record.refresh_token : undefined,
    expires_in: typeof record.expires_in === "number" ? record.expires_in : undefined,
    user: record.user,
  };
}

function config() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return { url: parsed.origin, key };
  } catch {
    return null;
  }
}

function setSessionCookies(response: NextResponse, session: SupabaseSession) {
  if (session.access_token) {
    response.cookies.set(ACCESS_COOKIE, session.access_token, { ...COOKIE_BASE, maxAge: Math.max(60, session.expires_in ?? 3600) });
  }
  if (session.refresh_token) {
    response.cookies.set(REFRESH_COOKIE, session.refresh_token, { ...COOKIE_BASE, maxAge: 60 * 60 * 24 * 60 });
  }
}

function clearSessionCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", { ...COOKIE_BASE, maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, "", { ...COOKIE_BASE, maxAge: 0 });
}

async function readJson(response: Response): Promise<JsonRecord> {
  return response.json().catch(() => ({})) as Promise<JsonRecord>;
}

function errorMessage(payload: JsonRecord, fallback: string) {
  const raw = payload.msg || payload.message || payload.error_description || payload.error;
  if (typeof raw !== "string") return fallback;
  const normalized = raw.toLowerCase();
  if (normalized.includes("already registered") || normalized.includes("already been registered")) return "An account with this email already exists. Please sign in.";
  if (normalized.includes("invalid login credentials")) return "Incorrect email or password.";
  if (normalized.includes("password") && normalized.includes("least")) return "Please choose a stronger password.";
  if (normalized.includes("email not confirmed")) return "Please verify your email address before signing in.";
  return raw.slice(0, 240);
}

async function supabaseFetch(path: string, key: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Content-Type", "application/json");
  return fetch(path, { ...init, cache: "no-store", headers });
}

export async function handleSupabaseAuth(request: NextRequest, path: string[]): Promise<NextResponse | null> {
  if (path[0] !== "auth" || !["register", "login", "email-otp-send", "email-otp-verify", "logout", "me", "session", "verify"].includes(path[1] || "")) return null;
  const action = path[1] as AuthPath;
  const expectedMethod = action === "me" ? "GET" : "POST";
  if (request.method !== expectedMethod) {
    return NextResponse.json({ error: "METHOD_NOT_ALLOWED", message: "This authentication method is not supported." }, { status: 405 });
  }

  const settings = config();
  if (!settings) {
    return NextResponse.json({ error: "AUTH_NOT_CONFIGURED", message: "Secure account services are not configured. Please try again later." }, { status: 503 });
  }

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (action === "email-otp-send" || action === "email-otp-verify") {
    const parsedBody = await readJsonObject(request, MAX_BODY_BYTES);
    if (!parsedBody.ok) return NextResponse.json(
      parsedBody.status === 413
        ? { error: "REQUEST_TOO_LARGE", message: "The request is too large." }
        : { error: "INVALID_REQUEST", message: "Enter your email and verification code." },
      { status: parsedBody.status },
    );
    const input: JsonRecord = parsedBody.value;
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "INVALID_EMAIL", message: "Enter a valid email address." }, { status: 400 });
    if (action === "email-otp-send") {
      const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
      if (fullName && (fullName.length < 2 || fullName.length > 120)) return NextResponse.json({ error: "INVALID_NAME", message: "Enter a valid full name." }, { status: 400 });
      const accountType = typeof input.accountType === "string" ? input.accountType : "";
      const allowedAccountTypes = ["business", "agency", "student", "creator", "individual"];
      if (accountType && !allowedAccountTypes.includes(accountType)) return NextResponse.json({ error: "INVALID_ACCOUNT_TYPE", message: "Choose a supported account type." }, { status: 400 });
      const accountGoal = typeof input.accountGoal === "string" ? input.accountGoal : "";
      const allowedAccountGoals = ["get_more_customers", "manage_campaigns", "learn_skills", "create_content", "explore_tools"];
      if (accountGoal && !allowedAccountGoals.includes(accountGoal)) return NextResponse.json({ error: "INVALID_ACCOUNT_GOAL", message: "Choose a supported account goal." }, { status: 400 });
      const userMetadata = { ...(fullName ? { full_name: fullName } : {}), ...(accountType ? { account_type: accountType } : {}), ...(accountGoal ? { account_goal: accountGoal } : {}) };
      const callbackUrl = new URL("/auth/callback", request.nextUrl.origin);
      callbackUrl.searchParams.set("next", "/hub");
      const upstream = await supabaseFetch(settings.url + "/auth/v1/otp?redirect_to=" + encodeURIComponent(callbackUrl.toString()), settings.key, { method: "POST", body: JSON.stringify({ email, create_user: true, ...(Object.keys(userMetadata).length ? { data: userMetadata } : {}) }), signal: request.signal });
      const payload = await readJson(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "OTP_SEND_FAILED", message: errorMessage(payload, "We could not send your one-time code. Please try again.") }, { status: upstream.status });
      return NextResponse.json({ success: true, message: "A one-time code has been sent to your email address." });
    }
    const token = typeof input.otp === "string" ? input.otp.trim() : "";
    if (!/^\d{6,8}$/.test(token)) return NextResponse.json({ error: "INVALID_OTP", message: "Enter the one-time code from your email." }, { status: 400 });
    const upstream = await supabaseFetch(settings.url + "/auth/v1/verify", settings.key, { method: "POST", body: JSON.stringify({ email, token, type: "email" }), signal: request.signal });
    const payload = await readJson(upstream);
    const session = asSession(payload);
    if (!upstream.ok || !session?.access_token || !session.refresh_token) return NextResponse.json({ error: "OTP_VERIFY_FAILED", message: errorMessage(payload, "That code is invalid or expired. Request a new code.") }, { status: upstream.ok ? 400 : upstream.status });
    const response = NextResponse.json({ success: true, user: session.user || null });
    setSessionCookies(response, session);
    return response;
  }

  if (action === "register" || action === "login") {
    const parsedBody = await readJsonObject(request, MAX_BODY_BYTES);
    if (!parsedBody.ok) return NextResponse.json(
      parsedBody.status === 413
        ? { error: "REQUEST_TOO_LARGE", message: "The request is too large." }
        : { error: "INVALID_REQUEST", message: "Please check the submitted details." },
      { status: parsedBody.status },
    );
    const input: JsonRecord = parsedBody.value;
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < (action === "register" ? 12 : 1) || password.length > 128) {
      return NextResponse.json({ error: "INVALID_CREDENTIALS", message: action === "register" ? "Enter a valid email and a password with at least 12 characters." : "Enter a valid email and password." }, { status: 400 });
    }

    if (action === "register") {
      const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
      if (fullName.length < 2 || fullName.length > 120) {
        return NextResponse.json({ error: "INVALID_NAME", message: "Enter your full name (2–120 characters)." }, { status: 400 });
      }
      const callbackUrl = new URL("/auth/complete", request.nextUrl.origin);
      const requestedNext = typeof input.next === "string" ? input.next : "/hub";
      callbackUrl.searchParams.set("next", requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/hub");
      const upstream = await supabaseFetch(`${settings.url}/auth/v1/signup?redirect_to=${encodeURIComponent(callbackUrl.toString())}`, settings.key, {
        method: "POST",
        body: JSON.stringify({ email, password, data: { full_name: fullName } }),
        signal: request.signal,
      });
      const payload = await readJson(upstream);
      if (!upstream.ok) return NextResponse.json({ error: "SIGNUP_FAILED", message: errorMessage(payload, "We couldn't create your account. Please try again.") }, { status: upstream.status });
      const session = asSession(payload.access_token ? payload : payload.session);
      const response = NextResponse.json({
        user: payload.user || null,
        verificationRequired: !session?.access_token,
        message: session?.access_token ? "Your account is ready. You are now signed in." : "Check your email for a verification link to activate your account.",
      }, { status: 201 });
      if (session) setSessionCookies(response, session);
      return response;
    }

    const upstream = await supabaseFetch(`${settings.url}/auth/v1/token?grant_type=password`, settings.key, {
      method: "POST",
      body: JSON.stringify({ email, password }),
      signal: request.signal,
    });
    const payload = await readJson(upstream);
    if (!upstream.ok) return NextResponse.json({ error: "LOGIN_FAILED", message: errorMessage(payload, "Sign-in failed. Check your details and try again.") }, { status: upstream.status });
    const response = NextResponse.json({ user: payload.user || null });
    const session = asSession(payload);
    if (session) setSessionCookies(response, session);
    return response;
  }

  if (action === "verify" || action === "session") {
    const parsedBody = await readJsonObject(request, MAX_BODY_BYTES);
    if (!parsedBody.ok) return NextResponse.json(
      parsedBody.status === 413
        ? { error: "REQUEST_TOO_LARGE", message: "The request is too large." }
        : { error: "INVALID_REQUEST", message: "The verification response is invalid. Please try again." },
      { status: parsedBody.status },
    );
    const input: JsonRecord = parsedBody.value;

    let session: SupabaseSession | null = null;
    if (action === "verify") {
      const tokenHash = typeof input.token_hash === "string" ? input.token_hash : "";
      const type = typeof input.type === "string" ? input.type : "";
      if (!tokenHash || tokenHash.length > 4096 || !["signup", "email", "email_change", "recovery", "invite", "magiclink"].includes(type)) {
        return NextResponse.json({ error: "INVALID_VERIFICATION", message: "The verification link is invalid or expired." }, { status: 400 });
      }
      const verification = await supabaseFetch(`${settings.url}/auth/v1/verify`, settings.key, {
        method: "POST",
        body: JSON.stringify({ token_hash: tokenHash, type }),
        signal: request.signal,
      });
      const verifiedPayload = await readJson(verification);
      const verifiedSession = asSession(verifiedPayload);
      if (!verification.ok || !verifiedSession?.access_token || !verifiedSession.refresh_token) {
        return NextResponse.json({ error: "VERIFICATION_FAILED", message: errorMessage(verifiedPayload, "The verification link is invalid or expired. Please request a new one.") }, { status: 400 });
      }
      session = verifiedSession;
    } else {
      const suppliedAccessToken = typeof input.access_token === "string" ? input.access_token : "";
      const suppliedRefreshToken = typeof input.refresh_token === "string" ? input.refresh_token : "";
      if (!suppliedAccessToken || suppliedAccessToken.length > 8192 || !suppliedRefreshToken || suppliedRefreshToken.length > 8192) {
        return NextResponse.json({ error: "INVALID_SESSION", message: "The sign-in response is incomplete. Please try again." }, { status: 400 });
      }
      const verified = await supabaseFetch(`${settings.url}/auth/v1/user`, settings.key, {
        method: "GET",
        headers: { Authorization: `Bearer ${suppliedAccessToken}` },
        signal: request.signal,
      });
      if (!verified.ok) return NextResponse.json({ error: "INVALID_SESSION", message: "The sign-in response could not be verified. Please sign in again." }, { status: 401 });
      session = {
        access_token: suppliedAccessToken,
        refresh_token: suppliedRefreshToken,
        expires_in: Number.isFinite(Number(input.expires_in)) ? Number(input.expires_in) : 3600,
        user: await readJson(verified),
      };
    }

    const response = NextResponse.json({ success: true, user: session.user || null });
    setSessionCookies(response, session);
    return response;
  }

  if (action === "logout") {
    if (accessToken) {
      await supabaseFetch(`${settings.url}/auth/v1/logout`, settings.key, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: request.signal,
      }).catch(() => null);
    }
    const response = NextResponse.json({ success: true });
    clearSessionCookies(response);
    return response;
  }

  let token = accessToken;
  let refreshed: JsonRecord | null = null;

  const refreshSession = async () => {
    if (!refreshToken) return false;
    const refreshResponse = await supabaseFetch(`${settings.url}/auth/v1/token?grant_type=refresh_token`, settings.key, {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
      signal: request.signal,
    });
    const refreshPayload = asSession(await readJson(refreshResponse));
    if (!refreshResponse.ok || !refreshPayload?.access_token) return false;
    refreshed = refreshPayload;
    token = refreshPayload.access_token;
    return true;
  };

  if (!token && refreshToken) await refreshSession();
  if (!token) {
    const response = NextResponse.json({ error: "AUTH_REQUIRED", message: "Please sign in to continue." }, { status: 401 });
    if (refreshToken) clearSessionCookies(response);
    return response;
  }

  let userResponse = await supabaseFetch(`${settings.url}/auth/v1/user`, settings.key, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    signal: request.signal,
  });
  if (userResponse.status === 401 && !refreshed && refreshToken && await refreshSession()) {
    userResponse = await supabaseFetch(`${settings.url}/auth/v1/user`, settings.key, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: request.signal,
    });
  }
  if (!userResponse.ok) {
    const response = NextResponse.json({ error: "AUTH_REQUIRED", message: "Your session has expired. Please sign in again." }, { status: 401 });
    clearSessionCookies(response);
    return response;
  }
  const user = await readJson(userResponse);
  const response = NextResponse.json({ user });
  if (refreshed) setSessionCookies(response, refreshed);
  return response;
}
