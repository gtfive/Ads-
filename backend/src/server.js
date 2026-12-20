import { createServer } from "node:http";
import { createCipheriv, createDecipheriv, createHmac, createPublicKey, randomBytes, randomInt, randomUUID, timingSafeEqual, verify as verifySignature } from "node:crypto";
import { pool, transaction } from "./db.js";
import { createSessionToken, hashPassword, sha256, verifyPassword } from "./security.js";
import { scoreCareerAssessment } from "./career-scoring.js";

const PORT = Number(process.env.PORT || 8080);
const COOKIE = process.env.SESSION_COOKIE_NAME || "ads_session";
const SESSION_DAYS = 14;
const MAX_BODY = 32 * 1024;
const ASSESSMENT_TERMS_VERSION = "2026-12-16-v1";
const ASSESSMENT_PRIVACY_VERSION = "2026-12-16-v1";
const ASSESSMENT_ACKNOWLEDGEMENT_VERSION = "assessment-consent-v1";
const origins = new Set((process.env.ALLOWED_ORIGINS || "").split(",").map((v) => v.trim()).filter(Boolean));

function json(res, status, body, headers = {}) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers });
  res.end(JSON.stringify(body));
}
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || "").split(";").map((v) => v.trim()).filter(Boolean).map((v) => {
    const i = v.indexOf("=");
    if (i < 0) return [v, ""];
    let value = "";
    try { value = decodeURIComponent(v.slice(i + 1)); } catch {}
    return [v.slice(0, i), value];
  }));
}
function cookie(token, maxAge) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
}
async function body(req) {
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error("Request body too large"), { status: 413 });
    chunks.push(chunk);
  }
  if (!size) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("Invalid JSON body"), { status: 400 }); }
}
function text(value, min, max) { return typeof value === "string" && value.trim().length >= min && value.trim().length <= max; }
function validUuid(value) { return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value); }
function emailValid(value) { return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }
function phoneValid(value) { return typeof value === "string" && /^\+[1-9]\d{7,14}$/.test(value); }
function phoneOtpConfigured() {
  const pepper = process.env.PHONE_OTP_PEPPER || (process.env.NODE_ENV === "test" ? "test-only-phone-otp-pepper-0123456789abcdef" : "");
  return pepper.length >= 32;
}
function phoneOtpDigest(phone, code) {
  const pepper = process.env.PHONE_OTP_PEPPER || (process.env.NODE_ENV === "test" ? "test-only-phone-otp-pepper-0123456789abcdef" : "");
  if (pepper.length < 32) throw new Error("PHONE_OTP_PEPPER must be configured with at least 32 characters");
  return createHmac("sha256", pepper).update(`${phone}:${code}`).digest();
}
async function sendPhoneOtpSms(phone, code) {
  if (process.env.NODE_ENV === "test") return;
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) throw new Error("SMS provider is not configured");
  const payload = new URLSearchParams({ To: phone, From: from, Body: `Your Mission Sky verification code is ${code}. It expires in 5 minutes. Do not share this code.` });
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
    method: "POST",
    headers: { authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`, "content-type": "application/x-www-form-urlencoded" },
    body: payload,
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("SMS provider rejected the message");
}
async function consumePhoneOtp(client, phone, code) {
  const found = await client.query(
    "SELECT id,code_hash,attempts FROM phone_otp_challenges WHERE phone_e164=$1 AND consumed_at IS NULL AND expires_at>now() AND attempts<5 ORDER BY created_at DESC LIMIT 1 FOR UPDATE",
    [phone],
  );
  if (!found.rowCount) return false;
  const challenge = found.rows[0];
  const expected = Buffer.from(challenge.code_hash);
  const actual = phoneOtpDigest(phone, code);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    await client.query("UPDATE phone_otp_challenges SET attempts=attempts+1 WHERE id=$1", [challenge.id]);
    return false;
  }
  await client.query("UPDATE phone_otp_challenges SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL", [challenge.id]);
  return true;
}


let googleJwksCache = null;
let googleJwksExpiresAt = 0;
function oauthBaseUrl() {
  const raw = process.env.APP_BASE_URL || (process.env.NODE_ENV === "test" ? "http://localhost:3000" : "");
  if (!raw) throw Object.assign(new Error("APP_BASE_URL is not configured"), { status: 503 });
  const base = new URL(raw);
  if (base.username || base.password || base.search || base.hash || base.pathname !== "/" ||
      (base.protocol !== "https:" && !(process.env.NODE_ENV === "test" && base.hostname === "localhost"))) {
    throw Object.assign(new Error("APP_BASE_URL must be a clean HTTPS origin"), { status: 503 });
  }
  return base.origin;
}
function oauthCallbackUri(provider) {
  return `${oauthBaseUrl()}/api/v1/auth/oauth/${provider}/callback`;
}
function oauthEncryptionKey() {
  const raw = process.env.OAUTH_STATE_ENCRYPTION_KEY;
  if (process.env.NODE_ENV === "test" && !raw) return Buffer.from("test-only-oauth-state-encryption-key-32", "utf8").subarray(0, 32);
  const key = Buffer.from(raw || "", "base64");
  if (key.length !== 32) throw Object.assign(new Error("OAUTH_STATE_ENCRYPTION_KEY must be a base64-encoded 32-byte key"), { status: 503 });
  return key;
}
function encryptOAuthVerifier(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", oauthEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return { ciphertext, iv, tag: cipher.getAuthTag() };
}
function decryptOAuthVerifier(row) {
  const decipher = createDecipheriv("aes-256-gcm", oauthEncryptionKey(), Buffer.from(row.verifier_iv));
  decipher.setAuthTag(Buffer.from(row.verifier_tag));
  return Buffer.concat([decipher.update(Buffer.from(row.verifier_ciphertext)), decipher.final()]).toString("utf8");
}
function oauthProviderConfig(provider) {
  if (process.env.NODE_ENV === "test") return { clientId: "mission-sky-test-client", clientSecret: "mission-sky-test-secret" };
  if (provider === "google") return { clientId: process.env.GOOGLE_OAUTH_CLIENT_ID, clientSecret: process.env.GOOGLE_OAUTH_CLIENT_SECRET };
  return { clientId: process.env.FACEBOOK_OAUTH_APP_ID, clientSecret: process.env.FACEBOOK_OAUTH_APP_SECRET };
}
function oauthRedirect(res, path, error, cookieHeader) {
  const target = new URL(path, oauthBaseUrl());
  if (error) target.searchParams.set("authError", error);
  const headers = { location: target.toString(), "cache-control": "no-store", "referrer-policy": "no-referrer" };
  if (cookieHeader) headers["set-cookie"] = cookieHeader;
  res.writeHead(303, headers);
  res.end();
}
async function verifyGoogleIdToken(idToken, clientId, nonceHash) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3) throw new Error("Invalid Google identity token");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  if (header.alg !== "RS256" || typeof header.kid !== "string") throw new Error("Unsupported Google token signature");
  if (!googleJwksCache || googleJwksExpiresAt < Date.now()) {
    const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error("Google signing keys unavailable");
    googleJwksCache = await response.json();
    const cacheControl = response.headers.get("cache-control") || "";
    const maxAge = Number(cacheControl.match(/max-age=(\d+)/)?.[1] || 3600);
    googleJwksExpiresAt = Date.now() + Math.min(maxAge, 86400) * 1000;
  }
  const jwk = googleJwksCache.keys?.find((key) => key.kid === header.kid && key.kty === "RSA");
  if (!jwk) throw new Error("Unknown Google signing key");
  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const signed = Buffer.from(`${parts[0]}.${parts[1]}`);
  const signature = Buffer.from(parts[2], "base64url");
  if (!verifySignature("RSA-SHA256", signed, publicKey, signature)) throw new Error("Google identity signature is invalid");
  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) ||
      !audiences.includes(clientId) || (claims.azp && claims.azp !== clientId) ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      !Number.isFinite(claims.iat) || claims.iat > now + 60 ||
      claims.email_verified !== true || typeof claims.sub !== "string" || !claims.sub ||
      typeof claims.email !== "string" || !emailValid(claims.email) ||
      typeof claims.nonce !== "string") throw new Error("Google identity claims are invalid");
  const actualNonceHash = sha256(claims.nonce);
  if (actualNonceHash.length !== nonceHash.length || !timingSafeEqual(actualNonceHash, nonceHash)) throw new Error("Google nonce mismatch");
  return { id: claims.sub, email: claims.email.trim().toLowerCase(), name: typeof claims.name === "string" ? claims.name : "", emailVerified: true };
}
async function fetchOAuthProfile(provider, code, redirectUri, stateRow, config) {
  if (process.env.NODE_ENV === "test") {
    const testVerifier = decryptOAuthVerifier(stateRow);
    if (testVerifier.length < 43) throw new Error("OAuth test verifier was not encrypted correctly");
    return { id: `test-${provider}-${code}`, email: `${provider}-${code}@example.test`, name: "Mission Sky Test User", emailVerified: provider === "google" };
  }
  if (provider === "google") {
    const verifier = decryptOAuthVerifier(stateRow);
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code", code_verifier: verifier }),
      signal: AbortSignal.timeout(12000),
    });
    if (!tokenResponse.ok) throw new Error("Google code exchange failed");
    const tokens = await tokenResponse.json();
    return verifyGoogleIdToken(tokens.id_token, config.clientId, Buffer.from(stateRow.nonce_hash));
  }
  const graphVersion = process.env.FACEBOOK_GRAPH_VERSION || "v24.0";
  const tokenUrl = new URL(`https://graph.facebook.com/${graphVersion}/oauth/access_token`);
  tokenUrl.search = new URLSearchParams({ client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: redirectUri, code }).toString();
  const tokenResponse = await fetch(tokenUrl, { signal: AbortSignal.timeout(12000) });
  if (!tokenResponse.ok) throw new Error("Facebook code exchange failed");
  const tokenData = await tokenResponse.json();
  if (typeof tokenData.access_token !== "string") throw new Error("Facebook access token missing");
  const profileUrl = new URL(`https://graph.facebook.com/${graphVersion}/me`);
  profileUrl.search = new URLSearchParams({ fields: "id,name,email" }).toString();
  const profileResponse = await fetch(profileUrl, { headers: { authorization: `Bearer ${tokenData.access_token}` }, signal: AbortSignal.timeout(12000) });
  if (!profileResponse.ok) throw new Error("Facebook profile request failed");
  const profile = await profileResponse.json();
  if (typeof profile.id !== "string" || typeof profile.email !== "string" || !emailValid(profile.email)) throw new Error("Facebook did not provide a usable email address");
  return { id: profile.id, email: profile.email.trim().toLowerCase(), name: typeof profile.name === "string" ? profile.name : "", emailVerified: false };
}
async function completeOAuthIdentity(provider, profile, intent, userId) {
  const existing = await pool.query(
    "SELECT u.id,u.email,u.full_name,u.status FROM oauth_accounts oa JOIN users u ON u.id=oa.user_id WHERE oa.provider=$1 AND oa.provider_user_id=$2",
    [provider, profile.id],
  );
  if (existing.rowCount) {
    const account = existing.rows[0];
    if (intent === "link" && account.id !== userId) throw Object.assign(new Error("This provider account is already linked elsewhere"), { status: 409 });
    if (account.status !== "active") throw Object.assign(new Error("This account is unavailable"), { status: 403 });
    if (intent === "link") return { linked: true };
    const token = createSessionToken();
    await pool.query("INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES($1,$2,$3,now()+($4 * interval '1 day'))", [randomUUID(), account.id, sha256(token), SESSION_DAYS]);
    await pool.query("UPDATE users SET last_login_at=now() WHERE id=$1", [account.id]);
    return { user: account, token };
  }
  if (intent === "link") {
    await pool.query("INSERT INTO oauth_accounts(provider,provider_user_id,user_id,email_at_link) VALUES($1,$2,$3,$4)", [provider, profile.id, userId, profile.email]);
    return { linked: true };
  }
  const collision = await pool.query("SELECT id FROM users WHERE email_normalized=lower(trim($1))", [profile.email]);
  if (collision.rowCount) throw Object.assign(new Error("An account already uses this email. Sign in with that account first, then link this provider."), { status: 409 });
  const userIdNew = randomUUID(), organizationId = randomUUID(), token = createSessionToken();
  const candidateName = (profile.name || "Mission Sky Member").trim().slice(0, 120);
  const fullName = candidateName.length >= 2 ? candidateName : "Mission Sky Member";
  const randomPasswordHash = await hashPassword(randomBytes(32).toString("base64url"));
  const created = await transaction(async (client) => {
    const user = await client.query(
      "INSERT INTO users(id,email,full_name,password_hash,email_verified_at) VALUES($1,$2,$3,$4,$5) RETURNING id,email,full_name,status",
      [userIdNew, profile.email, fullName, randomPasswordHash, profile.emailVerified ? new Date() : null],
    );
    await client.query("INSERT INTO organizations(id,name) VALUES($1,$2)", [organizationId, `${fullName}'s workspace`]);
    await client.query("INSERT INTO organization_members(organization_id,user_id,role) VALUES($1,$2,'owner')", [organizationId, userIdNew]);
    await client.query("INSERT INTO oauth_accounts(provider,provider_user_id,user_id,email_at_link) VALUES($1,$2,$3,$4)", [provider, profile.id, userIdNew, profile.email]);
    await client.query("INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES($1,$2,$3,now()+($4 * interval '1 day'))", [randomUUID(), userIdNew, sha256(token), SESSION_DAYS]);
    return user.rows[0];
  });
  return { user: created, token };
}
function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
function safeUser(row) { return { id: row.id ?? row.user_id, email: row.email, fullName: row.full_name, status: row.status }; }
function assertSameOrigin(req) {
  const origin = req.headers.origin;
  if (process.env.NODE_ENV === "production" && !origin) throw Object.assign(new Error("Origin header is required"), { status: 403 });
  if (origin && !origins.has(origin)) throw Object.assign(new Error("Origin not allowed"), { status: 403 });
}
async function session(req) {
  const token = cookies(req)[COOKIE];
  if (!token || token.length > 200) return null;
  const result = await pool.query(
    `SELECT s.id AS session_id, s.user_id, u.email, u.full_name, u.status, u.email_verified_at
     FROM auth_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > now() AND u.status = 'active'`,
    [sha256(token)],
  );
  return result.rows[0] || null;
}

async function authRateLimited(req, route, email, limit = 8) {
  const address = process.env.NODE_ENV === "test" ? `${req.socket.remoteAddress || "unknown"}:${req.headers.host || "test"}` : (req.socket.remoteAddress || "unknown");
  const keys = [
    sha256(`auth:${route}:ip:${address}`),
    sha256(`auth:${route}:email:${String(email).trim().toLowerCase()}`),
  ];
  for (const key of keys) {
    const result = await pool.query(
      `INSERT INTO auth_rate_limits(key_hash,window_started_at,attempts)
       VALUES($1,now(),1)
       ON CONFLICT(key_hash) DO UPDATE SET
         attempts=CASE WHEN auth_rate_limits.window_started_at < now()-interval '15 minutes' THEN 1 ELSE auth_rate_limits.attempts+1 END,
         window_started_at=CASE WHEN auth_rate_limits.window_started_at < now()-interval '15 minutes' THEN now() ELSE auth_rate_limits.window_started_at END,
         blocked_until=CASE
           WHEN auth_rate_limits.window_started_at < now()-interval '15 minutes' THEN NULL
           WHEN auth_rate_limits.attempts+1 > $2 THEN now()+interval '15 minutes'
           ELSE auth_rate_limits.blocked_until END,
         updated_at=now()
       RETURNING attempts,blocked_until`,
      [key, limit],
    );
    if (result.rows[0].blocked_until && new Date(result.rows[0].blocked_until).getTime() > Date.now()) return true;
  }
  return false;
}

async function requireSession(req) {
  const current = await session(req);
  if (!current) throw Object.assign(new Error("Authentication required"), { status: 401 });
  return current;
}
async function hasCurrentAssessmentConsent(userId) {
  const result = await pool.query(
    `SELECT 1 FROM learner_assessment_consents
     WHERE user_id=$1 AND terms_version=$2 AND privacy_notice_version=$3
       AND acknowledgement_version=$4 AND accepted=true
     ORDER BY accepted_at DESC LIMIT 1`,
    [userId, ASSESSMENT_TERMS_VERSION, ASSESSMENT_PRIVACY_VERSION, ASSESSMENT_ACKNOWLEDGEMENT_VERSION],
  );
  return result.rowCount > 0;
}
const QUESTION_DIMENSION_PRIORITY = {
  employment: ["technical","analytical","people","practical","communication","business","research","leadership","design","helping","creative","independent"],
  entrepreneurship: ["business","leadership","communication","analytical","creative","design","technical","independent","research","people","practical","helping"],
  freelancing: ["independent","communication","creative","technical","business","design","leadership","analytical","research","practical","people","helping"],
  creator_digital_business: ["communication","creative","design","business","leadership","independent","technical","research","people","analytical","helping","practical"],
  investing_trading_education: ["analytical","research","independent","business","technical","communication","leadership","creative","design","people","helping","practical"],
  research_innovation: ["research","analytical","technical","creative","design","independent","communication","business","leadership","people","helping","practical"],
  public_service: ["helping","people","communication","leadership","analytical","research","practical","business","creative","technical","design","independent"],
  skilled_trade_services: ["practical","technical","independent","analytical","leadership","communication","business","design","people","research","creative","helping"],
  social_impact: ["helping","people","communication","leadership","research","practical","creative","business","analytical","design","technical","independent"],
  exploring: [],
};

async function ensureAssessmentQuestionAssignments(client, assessmentId, userId) {
  const existing = await client.query(
    "SELECT COUNT(*)::int AS total FROM career_assessment_question_assignments WHERE assessment_id=$1",
    [assessmentId],
  );
  // Preserve immutable legacy snapshots; all new assessments use 35 questions.
  if (existing.rows[0].total === 120 || existing.rows[0].total === 35) return;
  if (existing.rows[0].total !== 0) throw new Error("Assessment question assignment snapshot is incomplete.");
  const context = await client.query(
    "SELECT primary_goal,preferred_languages FROM learner_learning_contexts WHERE user_id=$1",
    [userId],
  );
  const primaryGoal = context.rows[0]?.primary_goal || "exploring";
  const preferredLanguages = context.rows[0]?.preferred_languages || ["en"];
  const localeResult = await client.query(
    `SELECT locale FROM career_assessment_question_bank
      WHERE is_active=true AND locale=ANY($1::text[])
      GROUP BY locale
      ORDER BY MIN(array_position($1::text[],locale)) LIMIT 1`,
    [preferredLanguages],
  );
  const locale = localeResult.rows[0]?.locale || "en";
  const dimensions = QUESTION_DIMENSION_PRIORITY[primaryGoal] || [];
  const inserted = await client.query(
    `WITH eligible AS (
       SELECT question_key,question_version,locale,dimension_key,display_order,
              ROW_NUMBER() OVER (PARTITION BY dimension_key ORDER BY display_order,question_key) AS dimension_rank,
              CASE WHEN cardinality($4::text[])=0 THEN 100
                   ELSE COALESCE(array_position($4::text[],dimension_key),100) END AS goal_priority
       FROM career_assessment_question_bank
       WHERE is_active=true AND locale=$3
         AND effective_from<=now() AND (effective_until IS NULL OR effective_until>now())
         AND (eligible_goal_types='[]'::jsonb OR eligible_goal_types ? $2)
     ), selected AS (
       SELECT question_key,question_version,locale,dimension_key,display_order,
              ROW_NUMBER() OVER (ORDER BY dimension_rank,goal_priority,display_order,question_key) AS sequence_number
       FROM eligible
       ORDER BY dimension_rank,goal_priority,display_order,question_key
       LIMIT 35
     )
     INSERT INTO career_assessment_question_assignments(
       assessment_id,question_key,question_version,locale,sequence_number,selection_reason
     )
     SELECT $1,question_key,question_version,locale,sequence_number,
            CASE WHEN $2='exploring' THEN 'Balanced exploratory sequence across skill dimensions'
                 ELSE 'Balanced 35-question sequence for ' || $2 || '; prioritised dimension ' || dimension_key END
     FROM selected ORDER BY sequence_number
     RETURNING question_key`,
    [assessmentId,primaryGoal,locale,dimensions],
  );
  if (inserted.rowCount !== 35) throw new Error(`Expected 35 active assessment questions; assigned ${inserted.rowCount}.`);
  // A never-started legacy draft with no saved answers can safely adopt the new snapshot size.
  await client.query(
    `UPDATE career_assessments SET total_questions=35,updated_at=now()
      WHERE id=$1 AND total_questions=120
        AND NOT EXISTS (SELECT 1 FROM career_assessment_answers WHERE assessment_id=$1)`,
    [assessmentId],
  );
}
async function loadAssessmentQuestions(client, assessmentId) {
  const result = await client.query(
    `SELECT a.question_key AS "questionKey",a.question_version AS "questionVersion",
       a.locale,a.sequence_number AS "sequenceNumber",a.selection_reason AS "selectionReason",
       q.section_key AS "section",q.dimension_key AS "dimension",q.prompt,q.help_text AS "helpText",
       q.options,a.question_key AS "questionId",q.allow_skip AS "allowSkip"
     FROM career_assessment_question_assignments a
     JOIN career_assessment_question_bank q
       ON q.question_key=a.question_key AND q.question_version=a.question_version AND q.locale=a.locale
     WHERE a.assessment_id=$1 ORDER BY a.sequence_number`,
    [assessmentId],
  );
  return result.rows;
}

function assessmentConsentRequired(res, requestId) {
  return json(res, 403, {
    error: "Review and accept the current Terms & Conditions and Privacy Notice before continuing.",
    code: "ASSESSMENT_CONSENT_REQUIRED",
    consent: { termsVersion: ASSESSMENT_TERMS_VERSION, privacyNoticeVersion: ASSESSMENT_PRIVACY_VERSION, acknowledgementVersion: ASSESSMENT_ACKNOWLEDGEMENT_VERSION },
    requestId,
  });
}
async function orgRole(userId, orgId) {
  if (!validUuid(orgId)) return null;
  const result = await pool.query("SELECT role FROM organization_members WHERE user_id = $1 AND organization_id = $2", [userId, orgId]);
  return result.rows[0]?.role || null;
}
async function audit(client, orgId, actorId, action, entityType, entityId, requestId, metadata = {}) {
  await client.query(
    "INSERT INTO audit_logs(id, organization_id, actor_user_id, action, entity_type, entity_id, request_id, metadata) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
    [randomUUID(), orgId, actorId, action, entityType, entityId, requestId, JSON.stringify(metadata)],
  );
}
function campaign(row) {
  return {
    id: row.id, organizationId: row.organization_id, name: row.name, objective: row.objective,
    status: row.status, budget: Number(row.budget), currency: row.currency.trim(),
    startDate: row.start_date, endDate: row.end_date, channel: row.channel,
    createdAt: row.created_at, updatedAt: row.updated_at, version: row.version,
  };
}
const selectCampaign = `SELECT id, organization_id, name, objective, status, budget, currency, start_date::text AS start_date,
  end_date::text AS end_date, channel, created_at, updated_at, version FROM campaigns`;

async function handler(req, res) {
  const requestId = randomUUID();
  res.setHeader("x-request-id", requestId);
  const url = new URL(req.url || "/", "http://localhost");
  const method = req.method || "GET";
  if (method === "OPTIONS") {
    const origin = req.headers.origin;
    if (origin && origins.has(origin)) {
      res.writeHead(204, { "access-control-allow-origin": origin, "access-control-allow-credentials": "true", "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS", "access-control-allow-headers": "content-type", vary: "Origin" });
      return res.end();
    }
    return json(res, 403, { error: "Origin not allowed", requestId });
  }
  if (req.headers.origin && origins.has(req.headers.origin)) {
    res.setHeader("access-control-allow-origin", req.headers.origin);
    res.setHeader("access-control-allow-credentials", "true");
    res.setHeader("vary", "Origin");
  }
  try {
    if (method === "GET" && url.pathname === "/health/live") return json(res, 200, { status: "ok" });
    if (method === "GET" && url.pathname === "/health/ready") {
      await pool.query("SELECT 1");
      return json(res, 200, { status: "ready", database: "connected" });
    }

    if (method === "POST" && url.pathname === "/v1/auth/register") {
      assertSameOrigin(req);
      const input = await body(req);
      if (emailValid(input.email) && await authRateLimited(req, "register", input.email, 6)) return json(res, 429, { error: "Too many registration attempts. Try again in 15 minutes.", requestId }, { "retry-after": "900" });
      if (!emailValid(input.email) || !text(input.fullName, 2, 120) || typeof input.password !== "string" || input.password.length < 12 || input.password.length > 128) {
        return json(res, 400, { error: "Provide a valid email, full name, and password (12–128 characters).", requestId });
      }
      const userId = randomUUID(), orgId = randomUUID(), sessionId = randomUUID();
      const token = createSessionToken(), passwordHash = await hashPassword(input.password);
      const result = await transaction(async (client) => {
        const user = await client.query(
          "INSERT INTO users(id,email,full_name,password_hash) VALUES($1,$2,$3,$4) RETURNING id,email,full_name,status",
          [userId, input.email.trim(), input.fullName.trim(), passwordHash],
        );
        await client.query("INSERT INTO organizations(id,name) VALUES($1,$2)", [orgId, `${input.fullName.trim()}'s workspace`]);
        await client.query("INSERT INTO organization_members(organization_id,user_id,role) VALUES($1,$2,'owner')", [orgId, userId]);
        await client.query("INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES($1,$2,$3,now()+($4 * interval '1 day'))", [sessionId, userId, sha256(token), SESSION_DAYS]);
        await audit(client, orgId, userId, "auth.register", "user", userId, requestId);
        return user.rows[0];
      });
      return json(res, 201, { user: safeUser(result), organizationId: orgId }, { "set-cookie": cookie(token, SESSION_DAYS * 86400) });
    }

    if (method === "POST" && url.pathname === "/v1/auth/login") {
      assertSameOrigin(req);
      const input = await body(req);
      if (!emailValid(input.email) || typeof input.password !== "string") return json(res, 400, { error: "Invalid email or password.", requestId });
      if (await authRateLimited(req, "login", input.email, 8)) return json(res, 429, { error: "Too many login attempts. Try again in 15 minutes.", requestId }, { "retry-after": "900" });
      const found = await pool.query("SELECT id,email,full_name,password_hash,status FROM users WHERE email_normalized = lower(trim($1))", [input.email]);
      const user = found.rows[0];
      if (!user || user.status !== "active" || !(await verifyPassword(input.password, user.password_hash))) return json(res, 401, { error: "Invalid email or password.", requestId });
      const token = createSessionToken();
      await pool.query("INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES($1,$2,$3,now()+($4 * interval '1 day'))", [randomUUID(), user.id, sha256(token), SESSION_DAYS]);
      await pool.query("UPDATE users SET last_login_at=now() WHERE id=$1", [user.id]);
      return json(res, 200, { user: safeUser(user) }, { "set-cookie": cookie(token, SESSION_DAYS * 86400) });
    }


    if (method === "POST" && url.pathname === "/v1/auth/phone/send-otp") {
      assertSameOrigin(req);
      const input = await body(req);
      const phone = typeof input.phone === "string" ? input.phone.trim() : "";
      if (!phoneValid(phone)) return json(res, 400, { error: "Enter a valid phone number in international format, including country code.", requestId });
      if (await authRateLimited(req, "phone-send", phone, 3)) return json(res, 429, { error: "Too many code requests. Try again later.", requestId }, { "retry-after": "900" });
      const cooldown = process.env.NODE_ENV === "test" ? 0 : 60;
      const recent = await pool.query(
        "SELECT 1 FROM phone_otp_challenges WHERE phone_e164=$1 AND consumed_at IS NULL AND created_at>now()-($2 * interval '1 second') LIMIT 1",
        [phone, cooldown],
      );
      if (recent.rowCount) return json(res, 429, { error: "Please wait before requesting another code.", requestId }, { "retry-after": String(cooldown) });
      if (!phoneOtpConfigured()) return json(res, 503, { error: "Phone verification is not configured on this server yet.", requestId });
      const code = process.env.NODE_ENV === "test" ? "123456" : String(randomInt(0, 1000000)).padStart(6, "0");
      const challengeId = randomUUID();
      await pool.query("DELETE FROM phone_otp_challenges WHERE created_at<now()-interval '1 day'");
      await pool.query(
        "INSERT INTO phone_otp_challenges(id,phone_e164,code_hash,expires_at) VALUES($1,$2,$3,now()+interval '5 minutes')",
        [challengeId, phone, phoneOtpDigest(phone, code)],
      );
      try {
        await sendPhoneOtpSms(phone, code);
      } catch {
        await pool.query("UPDATE phone_otp_challenges SET consumed_at=now() WHERE id=$1", [challengeId]);
        return json(res, 503, { error: "Phone verification is temporarily unavailable. Please try again later.", requestId });
      }
      return json(res, 200, { success: true, message: "If this number can be verified, a code has been sent. It expires in 5 minutes." });
    }

    if (method === "POST" && url.pathname === "/v1/auth/phone/verify-otp") {
      assertSameOrigin(req);
      const input = await body(req);
      const phone = typeof input.phone === "string" ? input.phone.trim() : "";
      const otp = typeof input.otp === "string" ? input.otp.trim() : "";
      if (!phoneValid(phone) || !/^\d{6}$/.test(otp)) return json(res, 400, { error: "Enter a valid phone number and six-digit code.", requestId });
      if (!phoneOtpConfigured()) return json(res, 503, { error: "Phone verification is not configured on this server yet.", requestId });
      if (await authRateLimited(req, "phone-verify", phone, 8)) return json(res, 429, { error: "Too many verification attempts. Try again later.", requestId }, { "retry-after": "900" });
      const user = await transaction(async (client) => {
        if (!(await consumePhoneOtp(client, phone, otp))) return null;
        const found = await client.query(
          "SELECT id,email,full_name,status FROM users WHERE phone_e164=$1 AND phone_verified_at IS NOT NULL AND status='active'",
          [phone],
        );
        return found.rows[0] || null;
      });
      if (!user) return json(res, 401, { error: "The code is invalid or expired, or this number is not linked to an active account.", requestId });
      const token = createSessionToken();
      await pool.query("INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES($1,$2,$3,now()+($4 * interval '1 day'))", [randomUUID(), user.id, sha256(token), SESSION_DAYS]);
      await pool.query("UPDATE users SET last_login_at=now() WHERE id=$1", [user.id]);
      return json(res, 200, { user: safeUser(user) }, { "set-cookie": cookie(token, SESSION_DAYS * 86400) });
    }

    if (method === "POST" && url.pathname === "/v1/auth/phone/link") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      const phone = typeof input.phone === "string" ? input.phone.trim() : "";
      const otp = typeof input.otp === "string" ? input.otp.trim() : "";
      if (!phoneValid(phone) || !/^\d{6}$/.test(otp)) return json(res, 400, { error: "Enter a valid phone number and six-digit code.", requestId });
      if (!phoneOtpConfigured()) return json(res, 503, { error: "Phone verification is not configured on this server yet.", requestId });
      if (await authRateLimited(req, "phone-link", phone, 5)) return json(res, 429, { error: "Too many phone-link attempts. Try again later.", requestId }, { "retry-after": "900" });
      try {
        const linked = await transaction(async (client) => {
          if (!(await consumePhoneOtp(client, phone, otp))) return false;
          const updated = await client.query(
            "UPDATE users SET phone_e164=$1,phone_verified_at=now() WHERE id=$2 RETURNING id",
            [phone, current.user_id],
          );
          return updated.rowCount === 1;
        });
        if (!linked) return json(res, 401, { error: "The code is invalid or expired.", requestId });
      } catch (error) {
        if (error.code === "23505") return json(res, 409, { error: "This phone number is already linked to another account.", requestId });
        throw error;
      }
      return json(res, 200, { success: true, message: "Phone number verified and linked to your account." });
    }


    const oauthStartMatch = url.pathname.match(/^\/v1\/auth\/oauth\/(google|facebook)$/);
    if (method === "GET" && oauthStartMatch) {
      const provider = oauthStartMatch[1];
      const config = oauthProviderConfig(provider);
      if (!config.clientId || !config.clientSecret) {
        try { oauthRedirect(res, "/sign-in", "provider_not_configured"); return; }
        catch { return json(res, 503, { error: "This sign-in provider is not configured yet.", requestId }); }
      }
      let redirectUri;
      let encrypted;
      let verifier;
      try {
        redirectUri = oauthCallbackUri(provider);
        verifier = randomBytes(32).toString("base64url");
        encrypted = encryptOAuthVerifier(verifier);
      } catch {
        try { oauthRedirect(res, "/sign-in", "oauth_not_configured"); }
        catch { return json(res, 503, { error: "Social sign-in is not configured on this server yet.", requestId }); }
        return;
      }
      if (await authRateLimited(req, "oauth-start", provider, 10)) return json(res, 429, { error: "Too many sign-in attempts. Try again later.", requestId }, { "retry-after": "900" });
      const intent = url.searchParams.get("intent") === "link" ? "link" : "login";
      let current = null;
      if (intent === "link") current = await requireSession(req);
      const state = randomBytes(32).toString("base64url");
      const nonce = randomBytes(32).toString("base64url");
      const stateId = randomUUID();
      await pool.query("DELETE FROM oauth_login_states WHERE expires_at<now() OR consumed_at IS NOT NULL");
      await pool.query(
        "INSERT INTO oauth_login_states(id,provider,intent,user_id,session_id,state_hash,nonce_hash,verifier_ciphertext,verifier_iv,verifier_tag,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now()+interval '10 minutes')",
        [stateId, provider, intent, current?.user_id || null, current?.session_id || null, sha256(state), sha256(nonce), encrypted.ciphertext, encrypted.iv, encrypted.tag],
      );
      let authorization;
      if (provider === "google") {
        authorization = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        authorization.search = new URLSearchParams({
          client_id: config.clientId, redirect_uri: redirectUri, response_type: "code",
          scope: "openid email profile", state, nonce,
          code_challenge: sha256(verifier).toString("base64url"), code_challenge_method: "S256",
          prompt: "select_account",
        }).toString();
      } else {
        const graphVersion = process.env.FACEBOOK_GRAPH_VERSION || "v24.0";
        authorization = new URL(`https://www.facebook.com/${graphVersion}/dialog/oauth`);
        authorization.search = new URLSearchParams({
          client_id: config.clientId, redirect_uri: redirectUri, response_type: "code",
          scope: "email,public_profile", state,
        }).toString();
      }
      res.writeHead(302, { location: authorization.toString(), "cache-control": "no-store", "referrer-policy": "no-referrer" });
      return res.end();
    }

    const oauthCallbackMatch = url.pathname.match(/^\/v1\/auth\/oauth\/(google|facebook)\/callback$/);
    if (method === "GET" && oauthCallbackMatch) {
      const provider = oauthCallbackMatch[1];
      const state = url.searchParams.get("state") || "";
      const code = url.searchParams.get("code") || "";
      if (!state || state.length > 200 || url.searchParams.has("error")) {
        oauthRedirect(res, "/sign-in", "oauth_cancelled");
        return;
      }
      const stateRow = await transaction(async (client) => {
        const found = await client.query(
          "SELECT id,provider,intent,user_id,session_id,nonce_hash,verifier_ciphertext,verifier_iv,verifier_tag FROM oauth_login_states WHERE state_hash=$1 AND provider=$2 AND consumed_at IS NULL AND expires_at>now() FOR UPDATE",
          [sha256(state), provider],
        );
        if (!found.rowCount) return null;
        await client.query("UPDATE oauth_login_states SET consumed_at=now() WHERE id=$1", [found.rows[0].id]);
        return found.rows[0];
      });
      if (!stateRow) {
        oauthRedirect(res, "/sign-in", "oauth_state_expired");
        return;
      }
      if (stateRow.intent === "link") {
        const current = await session(req);
        if (!current || current.user_id !== stateRow.user_id || current.session_id !== stateRow.session_id) {
          oauthRedirect(res, "/sign-in", "oauth_session_changed");
          return;
        }
      }
      try {
        const config = oauthProviderConfig(provider);
        if (!config.clientId || !config.clientSecret || !code) throw new Error("OAuth provider configuration or code is missing");
        const profile = await fetchOAuthProfile(provider, code, oauthCallbackUri(provider), stateRow, config);
        const result = await completeOAuthIdentity(provider, profile, stateRow.intent, stateRow.user_id);
        if (result.linked) {
          oauthRedirect(res, `/learning/my-learning?providerLinked=${provider}`, null, null);
          return;
        }
        oauthRedirect(res, "/learning/my-learning", null, cookie(result.token, SESSION_DAYS * 86400));
      } catch (error) {
        const safeCode = error.status === 409 ? "account_exists" : error.status === 403 ? "account_unavailable" : "oauth_failed";
        oauthRedirect(res, "/sign-in", safeCode);
      }
      return;
    }

    if (method === "POST" && url.pathname === "/v1/auth/logout") {
      assertSameOrigin(req);
      const token = cookies(req)[COOKIE];
      if (token) await pool.query("UPDATE auth_sessions SET revoked_at=now() WHERE token_hash=$1 AND revoked_at IS NULL", [sha256(token)]);
      return json(res, 200, { success: true }, { "set-cookie": cookie("", 0) });
    }

    if (method === "GET" && url.pathname === "/v1/auth/me") {
      const current = await requireSession(req);
      const memberships = await pool.query("SELECT o.id,o.name,om.role FROM organization_members om JOIN organizations o ON o.id=om.organization_id WHERE om.user_id=$1 ORDER BY o.created_at", [current.user_id]);
      return json(res, 200, { user: safeUser(current), organizations: memberships.rows.map((r) => ({ id: r.id, name: r.name, role: r.role })) });
    }


    const invitationCollection = url.pathname.match(/^\/v1\/organizations\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/invitations$/i);
    const invitationRevoke = url.pathname.match(/^\/v1\/organizations\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/invitations\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/revoke$/i);

    if (invitationCollection && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const orgId = invitationCollection[1];
      const role = await orgRole(current.user_id, orgId);
      if (!role) return json(res, 404, { error: "Organization not found", requestId });
      if (!["owner", "admin"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const input = await body(req);
      if (!emailValid(input.email) || !["admin", "member", "viewer"].includes(input.role)) return json(res, 400, { error: "Valid email and invitation role are required.", requestId });
      const token = createSessionToken();
      const invitationId = randomUUID();
      const result = await transaction(async (client) => {
        const inserted = await client.query(
          "INSERT INTO organization_invitations(id,organization_id,email_normalized,role,token_hash,invited_by,expires_at) VALUES($1,$2,lower(trim($3)),$4,$5,$6,now()+interval '7 days') RETURNING id,email_normalized,role,expires_at,created_at",
          [invitationId, orgId, input.email, input.role, sha256(token), current.user_id],
        );
        await audit(client, orgId, current.user_id, "organization.invitation_created", "invitation", invitationId, requestId, { role: input.role });
        return inserted.rows[0];
      });
      return json(res, 201, { invitation: { id: result.id, email: result.email_normalized, role: result.role, expiresAt: result.expires_at, createdAt: result.created_at, token } });
    }

    if (invitationCollection && method === "GET") {
      const current = await requireSession(req);
      const orgId = invitationCollection[1];
      const role = await orgRole(current.user_id, orgId);
      if (!role) return json(res, 404, { error: "Organization not found", requestId });
      if (!["owner", "admin"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const result = await pool.query("SELECT id,email_normalized AS email,role,invited_by,expires_at,accepted_at,revoked_at,created_at FROM organization_invitations WHERE organization_id=$1 ORDER BY created_at DESC LIMIT 100", [orgId]);
      return json(res, 200, { invitations: result.rows });
    }

    if (invitationRevoke && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const orgId = invitationRevoke[1];
      const role = await orgRole(current.user_id, orgId);
      if (!role) return json(res, 404, { error: "Organization not found", requestId });
      if (!["owner", "admin"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const result = await transaction(async (client) => {
        const revoked = await client.query("UPDATE organization_invitations SET revoked_at=now() WHERE id=$1 AND organization_id=$2 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>now() RETURNING id", [invitationRevoke[2], orgId]);
        if (revoked.rowCount) await audit(client, orgId, current.user_id, "organization.invitation_revoked", "invitation", invitationRevoke[2], requestId);
        return revoked.rowCount;
      });
      return json(res, result ? 200 : 404, result ? { success: true } : { error: "Pending invitation not found", requestId });
    }

    if (url.pathname === "/v1/invitations/accept" && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      if (!current.email_verified_at) return json(res, 403, { error: "Verify your email before accepting an organization invitation.", requestId });
      const input = await body(req);
      if (!text(input.token, 20, 200)) return json(res, 400, { error: "Invitation token is required.", requestId });
      const accepted = await transaction(async (client) => {
        const found = await client.query("SELECT id,organization_id,email_normalized,role FROM organization_invitations WHERE token_hash=$1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>now() FOR UPDATE", [sha256(input.token)]);
        if (!found.rowCount) return { error: "invalid" };
        const invitation = found.rows[0];
        if (invitation.email_normalized !== String(current.email).trim().toLowerCase()) return { error: "email" };
        await client.query("INSERT INTO organization_members(organization_id,user_id,role) VALUES($1,$2,$3) ON CONFLICT (organization_id,user_id) DO NOTHING", [invitation.organization_id, current.user_id, invitation.role]);
        await client.query("UPDATE organization_invitations SET accepted_at=now() WHERE id=$1", [invitation.id]);
        await audit(client, invitation.organization_id, current.user_id, "organization.invitation_accepted", "invitation", invitation.id, requestId);
        return { organizationId: invitation.organization_id, role: invitation.role };
      });
      if (accepted.error === "email") return json(res, 403, { error: "Invitation email does not match the signed-in account.", requestId });
      if (accepted.error) return json(res, 404, { error: "Invitation is invalid, expired, or already used.", requestId });
      return json(res, 200, { success: true, ...accepted });
    }


    const platformAccountCollection = url.pathname.match(/^\/v1\/organizations\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/ad-platform-accounts$/i);
    const platformAccountItem = url.pathname.match(/^\/v1\/organizations\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/ad-platform-accounts\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i);

    if (platformAccountCollection && method === "GET") {
      const current = await requireSession(req);
      const orgId = platformAccountCollection[1];
      if (!(await orgRole(current.user_id, orgId))) return json(res, 404, { error: "Organization not found", requestId });
      const result = await pool.query(
        "SELECT id,platform,external_account_id AS externalAccountId,account_name AS accountName,currency,timezone,status,last_sync_at AS lastSyncAt,created_at AS createdAt,updated_at AS updatedAt FROM ad_platform_accounts WHERE organization_id=$1 ORDER BY created_at DESC LIMIT 100",
        [orgId],
      );
      return json(res, 200, { accounts: result.rows });
    }

    if (platformAccountCollection && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const orgId = platformAccountCollection[1];
      const role = await orgRole(current.user_id, orgId);
      if (!role) return json(res, 404, { error: "Organization not found", requestId });
      if (!["owner", "admin"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const input = await body(req);
      const platform = ["meta", "google", "tiktok", "linkedin"].includes(input.platform) ? input.platform : null;
      if (!platform || !text(input.externalAccountId, 1, 200) || !text(input.accountName, 1, 160) ||
          (input.currency !== undefined && !/^[A-Z]{3}$/.test(input.currency)) ||
          (input.timezone !== undefined && !text(input.timezone, 1, 80))) {
        return json(res, 400, { error: "Provide a supported platform, external account ID, account name, and valid optional currency/timezone.", requestId });
      }
      const id = randomUUID();
      try {
        const result = await transaction(async (client) => {
          const inserted = await client.query(
            "INSERT INTO ad_platform_accounts(id,organization_id,platform,external_account_id,account_name,currency,timezone,status) VALUES($1,$2,$3,$4,$5,$6,$7,'disconnected') RETURNING id,platform,external_account_id AS \"externalAccountId\",account_name AS \"accountName\",currency,timezone,status,created_at AS \"createdAt\"",
            [id, orgId, platform, input.externalAccountId.trim(), input.accountName.trim(), input.currency || "USD", input.timezone || "UTC"],
          );
          await audit(client, orgId, current.user_id, "ad_platform_account.created", "ad_platform_account", id, requestId, { platform });
          return inserted.rows[0];
        });
        return json(res, 201, { account: result });
      } catch (error) {
        if (error.code === "23505") return json(res, 409, { error: "This external account is already registered in the organization.", requestId });
        throw error;
      }
    }

    if (platformAccountItem && method === "PATCH") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const orgId = platformAccountItem[1], accountId = platformAccountItem[2];
      const role = await orgRole(current.user_id, orgId);
      if (!role) return json(res, 404, { error: "Organization not found", requestId });
      if (!["owner", "admin"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const input = await body(req);
      if (!["paused", "disconnected", "reconnect_required"].includes(input.status)) return json(res, 400, { error: "Only paused, disconnected, or reconnect_required can be set manually. OAuth controls connected status.", requestId });
      const result = await transaction(async (client) => {
        const updated = await client.query(
          "UPDATE ad_platform_accounts SET status=$1, credential_ciphertext=CASE WHEN $1='disconnected' THEN NULL ELSE credential_ciphertext END, credential_nonce=CASE WHEN $1='disconnected' THEN NULL ELSE credential_nonce END, credential_auth_tag=CASE WHEN $1='disconnected' THEN NULL ELSE credential_auth_tag END, credential_key_version=CASE WHEN $1='disconnected' THEN NULL ELSE credential_key_version END WHERE id=$2 AND organization_id=$3 RETURNING id,status,updated_at AS \"updatedAt\"",
          [input.status, accountId, orgId],
        );
        if (updated.rowCount) await audit(client, orgId, current.user_id, "ad_platform_account.status_changed", "ad_platform_account", accountId, requestId, { status: input.status });
        return updated.rows[0] || null;
      });
      return json(res, result ? 200 : 404, result ? { account: result } : { error: "Ad platform account not found", requestId });
    }

    if (platformAccountItem && method === "DELETE") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const orgId = platformAccountItem[1], accountId = platformAccountItem[2];
      const role = await orgRole(current.user_id, orgId);
      if (!role) return json(res, 404, { error: "Organization not found", requestId });
      if (!["owner", "admin"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const result = await transaction(async (client) => {
        const removed = await client.query("DELETE FROM ad_platform_accounts WHERE id=$1 AND organization_id=$2 RETURNING id", [accountId, orgId]);
        if (removed.rowCount) await audit(client, orgId, current.user_id, "ad_platform_account.deleted", "ad_platform_account", accountId, requestId);
        return removed.rowCount;
      });
      return json(res, result ? 200 : 404, result ? { success: true } : { error: "Ad platform account not found", requestId });
    }

    if (url.pathname === "/v1/overview" && method === "GET") {
      const current = await requireSession(req);
      const orgId = url.searchParams.get("organizationId");
      if (!orgId || !(await orgRole(current.user_id, orgId))) return json(res, 404, { error: "Organization not found", requestId });
      const from = url.searchParams.get("from");
      const to = url.searchParams.get("to");
      if ((from && !validDate(from)) || (to && !validDate(to)) || (from && to && from > to)) return json(res, 400, { error: "Invalid date range", requestId });
      const result = await pool.query(
        `SELECT COUNT(DISTINCT c.id)::int AS campaign_count,
          COUNT(DISTINCT c.id) FILTER (WHERE c.status = 'active')::int AS active_count,
          COUNT(DISTINCT c.id) FILTER (WHERE c.status = 'paused')::int AS paused_count,
          COALESCE(SUM(m.spend),0)::text AS spend, COALESCE(SUM(m.impressions),0)::text AS impressions,
          COALESCE(SUM(m.clicks),0)::text AS clicks, COALESCE(SUM(m.conversions),0)::text AS conversions
         FROM campaigns c LEFT JOIN campaign_metrics m ON m.campaign_id = c.id
          AND ($2::date IS NULL OR m.bucket_start >= $2::date)
          AND ($3::date IS NULL OR m.bucket_start < ($3::date + interval '1 day'))
         WHERE c.organization_id = $1 AND c.archived_at IS NULL`,
        [orgId, from || null, to || null],
      );
      const row = result.rows[0];
      return json(res, 200, { overview: { campaignCount: row.campaign_count, activeCount: row.active_count, pausedCount: row.paused_count, spend: Number(row.spend), impressions: Number(row.impressions), clicks: Number(row.clicks), conversions: Number(row.conversions) } });
    }

    if (url.pathname === "/v1/campaigns" && method === "GET") {
      const current = await requireSession(req);
      const orgId = url.searchParams.get("organizationId");
      if (!orgId) return json(res, 400, { error: "organizationId is required", requestId });
      if (!(await orgRole(current.user_id, orgId))) return json(res, 404, { error: "Organization not found", requestId });
      const status = url.searchParams.get("status");
      const values = [orgId];
      let where = "organization_id=$1 AND archived_at IS NULL";
      if (status) { if (!["draft","active","paused","completed"].includes(status)) return json(res, 400, { error: "Invalid status", requestId }); values.push(status); where += " AND status=$2"; }
      const result = await pool.query(`${selectCampaign} WHERE ${where} ORDER BY created_at DESC LIMIT 100`, values);
      return json(res, 200, { campaigns: result.rows.map(campaign) });
    }

    if (url.pathname === "/v1/campaigns" && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      const orgId = input.organizationId;
      if (!validUuid(orgId) || !(await orgRole(current.user_id, orgId))) return json(res, 404, { error: "Organization not found", requestId });
      const role = await orgRole(current.user_id, orgId);
      if (!["owner","admin","member"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      const name = typeof input.name === "string" ? input.name.trim() : input.name;
      const objective = input.objective;
      const budget = Number(input.budget);
      const currency = input.currency || "INR";
      const startDate = input.startDate;
      const endDate = input.endDate || null;
      const channel = input.channel || "Search";
      if (!text(name,2,120) || !["conversions","awareness","traffic","engagement"].includes(objective) || !Number.isFinite(budget) || budget < 0 || budget > 999999999999 || !["INR","USD","EUR","GBP"].includes(currency) || !validDate(startDate) || (endDate && (!validDate(endDate) || endDate < startDate)) || !["Search","Social","Display","Video"].includes(channel)) {
        return json(res, 400, { error: "Campaign details are invalid.", requestId });
      }
      const id = randomUUID();
      const result = await transaction(async (client) => {
        const inserted = await client.query(
          `INSERT INTO campaigns(id,organization_id,owner_user_id,name,objective,budget,currency,start_date,end_date,channel)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
          [id,orgId,current.user_id,name,objective,budget,currency,startDate,endDate,channel],
        );
        await audit(client,orgId,current.user_id,"campaign.created","campaign",id,requestId,{objective,currency});
        const row = await client.query(`${selectCampaign} WHERE id=$1`,[inserted.rows[0].id]);
        return row.rows[0];
      });
      return json(res, 201, { campaign: campaign(result) });
    }

    const match = url.pathname.match(/^\/v1\/campaigns\/([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?:\/(metrics))?$/i);
    if (match && !match[2] && method === "GET") {
      const current = await requireSession(req);
      const orgId = url.searchParams.get("organizationId");
      if (!orgId || !(await orgRole(current.user_id, orgId))) return json(res, 404, { error: "Campaign not found", requestId });
      const result = await pool.query(`${selectCampaign} WHERE id=$1 AND organization_id=$2 AND archived_at IS NULL`, [match[1], orgId]);
      if (!result.rowCount) return json(res, 404, { error: "Campaign not found", requestId });
      return json(res, 200, { campaign: campaign(result.rows[0]) });
    }
    if (match && match[2] === "metrics" && method === "GET") {
      const current = await requireSession(req);
      const orgId = url.searchParams.get("organizationId");
      if (!orgId || !(await orgRole(current.user_id, orgId))) return json(res, 404, { error: "Campaign not found", requestId });
      const exists = await pool.query("SELECT 1 FROM campaigns WHERE id=$1 AND organization_id=$2 AND archived_at IS NULL", [match[1], orgId]);
      if (!exists.rowCount) return json(res, 404, { error: "Campaign not found", requestId });
      const metrics = await pool.query("SELECT bucket_start, spend::text, impressions::text, clicks::text, conversions::text FROM campaign_metrics WHERE campaign_id=$1 ORDER BY bucket_start DESC LIMIT 500", [match[1]]);
      return json(res, 200, { metrics: metrics.rows.map((row) => ({ bucketStart: row.bucket_start, spend: Number(row.spend), impressions: Number(row.impressions), clicks: Number(row.clicks), conversions: Number(row.conversions) })) });
    }

    if (match && !match[2] && method === "PATCH") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      const orgId = input.organizationId;
      const role = orgId ? await orgRole(current.user_id, orgId) : null;
      if (!role) return json(res, 404, { error: "Campaign not found", requestId });
      if (!["owner","admin","member"].includes(role)) return json(res, 403, { error: "Insufficient permissions", requestId });
      if (!Number.isInteger(input.expectedVersion) || input.expectedVersion < 1) return json(res, 428, { error: "expectedVersion is required to prevent overwriting newer changes", requestId });
      const changes = [];
      const values = [match[1],orgId,input.expectedVersion];
      if (input.status !== undefined) {
        if (!["draft","active","paused","completed"].includes(input.status)) return json(res,400,{error:"Invalid status",requestId});
        values.push(input.status); changes.push(`status=$${values.length}`);
      }
      if (input.name !== undefined) {
        if (!text(input.name,2,120)) return json(res,400,{error:"Invalid campaign name",requestId});
        values.push(input.name.trim()); changes.push(`name=$${values.length}`);
      }
      if (!changes.length) return json(res,400,{error:"No supported changes supplied",requestId});
      changes.push("version=version+1","updated_at=now()");
      const result = await transaction(async (client) => {
        const updated = await client.query(`UPDATE campaigns SET ${changes.join(",")} WHERE id=$1 AND organization_id=$2 AND version=$3 AND archived_at IS NULL RETURNING id`,values);
        if (!updated.rowCount) return { conflict: true };
        await audit(client,orgId,current.user_id,"campaign.updated","campaign",match[1],requestId,{fields:Object.keys(input).filter((k)=>["status","name"].includes(k))});
        const row = await client.query(`${selectCampaign} WHERE id=$1`,[match[1]]);
        return row.rows[0];
      });
      if (!result) return json(res,404,{error:"Campaign not found",requestId});
      if (result.conflict) return json(res,409,{error:"Campaign was changed by another request. Reload it and retry.",requestId});
      return json(res,200,{campaign:campaign(result)});
    }


    // Mission Sky Learning Discovery: public catalogue and authenticated learner workspace.
    if (method === "GET" && url.pathname === "/v1/learning/tracks") {
      const result = await pool.query(
        `SELECT t.id,t.slug,t.title,t.summary,t.description,t.level,t.category,t.estimated_minutes AS "estimatedMinutes",
          t.published_at AS "publishedAt",COUNT(DISTINCT l.id)::int AS "lessonCount"
         FROM learning_tracks t LEFT JOIN learning_lessons l ON l.track_id=t.id AND l.status='published'
         WHERE t.status='published' GROUP BY t.id ORDER BY t.published_at DESC LIMIT 100`,
      );
      return json(res, 200, { tracks: result.rows });
    }

    const learningTrackMatch = url.pathname.match(/^\/v1\/learning\/tracks\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
    if (method === "GET" && learningTrackMatch) {
      const found = await pool.query(
        `SELECT id,slug,title,summary,description,level,category,estimated_minutes AS "estimatedMinutes"
         FROM learning_tracks WHERE slug=$1 AND status='published'`,
        [learningTrackMatch[1]],
      );
      if (!found.rowCount) return json(res, 404, { error: "Learning path not found", requestId });
      const modules = await pool.query(
        `SELECT m.id,m.title,m.summary,m.position,
          COALESCE(jsonb_agg(jsonb_build_object('id',l.id,'slug',l.slug,'title',l.title,'summary',l.summary,'estimatedMinutes',l.estimated_minutes,'position',l.position)
            ORDER BY l.position) FILTER (WHERE l.id IS NOT NULL), '[]'::jsonb) AS lessons
         FROM learning_modules m LEFT JOIN learning_lessons l ON l.module_id=m.id AND l.status='published'
         WHERE m.track_id=$1 GROUP BY m.id ORDER BY m.position`,
        [found.rows[0].id],
      );
      return json(res, 200, { track: { ...found.rows[0], modules: modules.rows } });
    }


    const lessonReadMatch = url.pathname.match(/^\/v1\/learning\/lessons\/([0-9a-f-]{36})$/i);
    if (method === "GET" && lessonReadMatch) {
      const current = await requireSession(req);
      const lesson = await pool.query(
        "SELECT l.id,l.slug,l.title,l.summary,l.content_blocks AS \"contentBlocks\",l.estimated_minutes AS \"estimatedMinutes\",t.id AS \"trackId\",t.slug AS \"trackSlug\",t.title AS \"trackTitle\" FROM learning_lessons l JOIN learning_tracks t ON t.id=l.track_id JOIN learning_enrollments e ON e.track_id=t.id AND e.user_id=$2 AND e.status IN ('active','completed') WHERE l.id=$1 AND l.status='published' AND t.status='published'",
        [lessonReadMatch[1], current.user_id],
      );
      if (!lesson.rowCount) return json(res, 404, { error: "Lesson not found for an active enrollment", requestId });
      const resources = await pool.query(
        "SELECT id,title,url,resource_type AS \"resourceType\",attribution,license_note AS \"licenseNote\" FROM learning_lesson_resources WHERE lesson_id=$1 ORDER BY position",
        [lessonReadMatch[1]],
      );
      return json(res, 200, { lesson: lesson.rows[0], resources: resources.rows });
    }

    const adminResourceMatch = url.pathname.match(/^\/v1\/admin\/learning\/lessons\/([0-9a-f-]{36})\/resources$/i);
    if (method === "POST" && adminResourceMatch) {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      if (!text(input.title,2,180) || typeof input.url !== "string" || !input.url.startsWith("https://") ||
          !["article","video","documentation","exercise","tool","other"].includes(input.resourceType) ||
          !Number.isInteger(input.position) || input.position < 1) {
        return json(res,400,{error:"Valid resource title, HTTPS URL, resource type and position are required.",requestId});
      }
      const created = await pool.query(
        "INSERT INTO learning_lesson_resources(id,lesson_id,title,url,resource_type,attribution,license_note,position) SELECT $1,l.id,$3,$4,$5,$6,$7,$8 FROM learning_lessons l JOIN learning_tracks t ON t.id=l.track_id WHERE l.id=$2 AND t.status='draft' RETURNING id,lesson_id AS \"lessonId\",title,url,resource_type AS \"resourceType\",attribution,license_note AS \"licenseNote\",position",
        [randomUUID(),adminResourceMatch[1],input.title.trim(),input.url,input.resourceType,input.attribution ?? null,input.licenseNote ?? null,input.position],
      );
      return json(res,created.rowCount?201:404,created.rowCount?{resource:created.rows[0]}:{error:"Lesson in a draft learning path not found",requestId});
    }

    if (method === "POST" && url.pathname === "/v1/learning/enrollments") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      if (!validUuid(input.trackId)) return json(res, 400, { error: "A valid trackId is required.", requestId });
      const track = await pool.query("SELECT id FROM learning_tracks WHERE id=$1 AND status='published'", [input.trackId]);
      if (!track.rowCount) return json(res, 404, { error: "Published learning path not found", requestId });
      const result = await pool.query(
        `INSERT INTO learning_enrollments(id,user_id,track_id) VALUES($1,$2,$3)
         ON CONFLICT(user_id,track_id) DO UPDATE SET updated_at=learning_enrollments.updated_at
         RETURNING id,track_id AS "trackId",status,enrolled_at AS "enrolledAt"`,
        [randomUUID(), current.user_id, input.trackId],
      );
      return json(res, 201, { enrollment: result.rows[0] });
    }

    if (method === "GET" && url.pathname === "/v1/learning/enrollments") {
      const current = await requireSession(req);
      const result = await pool.query(
        `SELECT e.id,e.track_id AS "trackId",e.status,e.enrolled_at AS "enrolledAt",e.completed_at AS "completedAt",
          t.slug,t.title,t.summary,
          COUNT(DISTINCT l.id)::int AS "totalLessons",
          COUNT(DISTINCT p.lesson_id) FILTER(WHERE p.status='completed')::int AS "completedLessons",
          CASE WHEN COUNT(DISTINCT l.id)=0 THEN 0
            ELSE ROUND(100.0 * COUNT(DISTINCT p.lesson_id) FILTER(WHERE p.status='completed') / COUNT(DISTINCT l.id))::int
          END AS "progressPercent"
         FROM learning_enrollments e JOIN learning_tracks t ON t.id=e.track_id
         LEFT JOIN learning_lessons l ON l.track_id=t.id AND l.status='published'
         LEFT JOIN learning_lesson_progress p ON p.enrollment_id=e.id AND p.lesson_id=l.id
         WHERE e.user_id=$1 GROUP BY e.id,t.id ORDER BY e.enrolled_at DESC`,
        [current.user_id],
      );
      return json(res, 200, { enrollments: result.rows });
    }

    const enrollmentProgressMatch = url.pathname.match(/^\/v1\/learning\/enrollments\/([0-9a-f-]{36})\/progress$/i);
    if (method === "GET" && enrollmentProgressMatch) {
      const current = await requireSession(req);
      const enrollment = await pool.query(
        "SELECT id,track_id,status FROM learning_enrollments WHERE id=$1 AND user_id=$2",
        [enrollmentProgressMatch[1], current.user_id],
      );
      if (!enrollment.rowCount) return json(res, 404, { error: "Enrollment not found", requestId });
      const progress = await pool.query(
        `SELECT p.lesson_id AS "lessonId",p.status,p.started_at AS "startedAt",p.completed_at AS "completedAt",p.updated_at AS "updatedAt"
         FROM learning_lesson_progress p WHERE p.enrollment_id=$1 ORDER BY p.updated_at DESC`,
        [enrollment.rows[0].id],
      );
      return json(res, 200, { enrollment: enrollment.rows[0], progress: progress.rows });
    }

    const lessonProgressMatch = url.pathname.match(/^\/v1\/learning\/enrollments\/([0-9a-f-]{36})\/lessons\/([0-9a-f-]{36})\/progress$/i);
    if (method === "PUT" && lessonProgressMatch) {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      if (!["in_progress","completed"].includes(input.status)) return json(res, 400, { error: "status must be in_progress or completed.", requestId });
      const result = await transaction(async (client) => {
        const enrollment = await client.query(
          "SELECT id,track_id FROM learning_enrollments WHERE id=$1 AND user_id=$2 AND status <> 'paused' FOR UPDATE",
          [lessonProgressMatch[1], current.user_id],
        );
        if (!enrollment.rowCount) return { error: "enrollment" };
        const trackId = enrollment.rows[0].track_id;
        const lesson = await client.query(
          "SELECT id FROM learning_lessons WHERE id=$1 AND track_id=$2 AND status='published'",
          [lessonProgressMatch[2], trackId],
        );
        if (!lesson.rowCount) return { error: "lesson" };
        const updated = await client.query(
          `INSERT INTO learning_lesson_progress(id,enrollment_id,lesson_id,track_id,status,completed_at)
           VALUES($1,$2,$3,$4,$5,CASE WHEN $5='completed' THEN now() ELSE NULL END)
           ON CONFLICT(enrollment_id,lesson_id) DO UPDATE SET status=EXCLUDED.status,
             completed_at=EXCLUDED.completed_at,updated_at=now()
           RETURNING lesson_id AS "lessonId",status,started_at AS "startedAt",completed_at AS "completedAt",updated_at AS "updatedAt"`,
          [randomUUID(), enrollment.rows[0].id, lessonProgressMatch[2], trackId, input.status],
        );
        const totals = await client.query(
          `SELECT COUNT(*)::int AS total,
             COUNT(*) FILTER(WHERE p.status='completed')::int AS completed
           FROM learning_lessons l LEFT JOIN learning_lesson_progress p
             ON p.lesson_id=l.id AND p.enrollment_id=$1
           WHERE l.track_id=$2 AND l.status='published'`,
          [enrollment.rows[0].id, trackId],
        );
        const complete = totals.rows[0].total > 0 && totals.rows[0].completed === totals.rows[0].total;
        await client.query(
          "UPDATE learning_enrollments SET status=$1,completed_at=$2,updated_at=now() WHERE id=$3",
          [complete ? "completed" : "active", complete ? new Date() : null, enrollment.rows[0].id],
        );
        return { progress: updated.rows[0], completedLessons: totals.rows[0].completed, totalLessons: totals.rows[0].total, enrollmentCompleted: complete };
      });
      if (result.error === "enrollment") return json(res, 404, { error: "Enrollment not found", requestId });
      if (result.error === "lesson") return json(res, 404, { error: "Published lesson not found in this enrollment", requestId });
      return json(res, 200, result);
    }

    // Platform-admin content management. Admin access is granted explicitly in platform_admins.
    if (url.pathname === "/v1/admin/learning/tracks" && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      if (!text(input.slug, 3, 120) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) ||
          !text(input.title, 3, 160) || !text(input.summary, 10, 320) || !text(input.description, 10, 10000) ||
          !["beginner","intermediate","founder"].includes(input.level) || !text(input.category, 2, 80) ||
          (input.estimatedMinutes !== undefined && (!Number.isInteger(input.estimatedMinutes) || input.estimatedMinutes < 1))) {
        return json(res, 400, { error: "Invalid learning path details.", requestId });
      }
      try {
        const created = await pool.query(
          `INSERT INTO learning_tracks(id,slug,title,summary,description,level,category,estimated_minutes,created_by)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
           RETURNING id,slug,title,summary,description,level,category,estimated_minutes AS "estimatedMinutes",status`,
          [randomUUID(),input.slug,input.title.trim(),input.summary.trim(),input.description.trim(),input.level,input.category.trim(),input.estimatedMinutes ?? null,current.user_id],
        );
        return json(res, 201, { track: created.rows[0] });
      } catch (error) {
        if (error.code === "23505") return json(res, 409, { error: "A learning path with this slug already exists.", requestId });
        throw error;
      }
    }

    const adminTrackMatch = url.pathname.match(/^\/v1\/admin\/learning\/tracks\/([0-9a-f-]{36})$/i);
    if (adminTrackMatch && method === "PATCH") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      if (!["draft","published","archived"].includes(input.status)) return json(res, 400, { error: "A valid status is required.", requestId });
      if (input.status === "published") {
        const content = await pool.query(
          `SELECT COUNT(DISTINCT m.id)::int AS modules,COUNT(DISTINCT l.id)::int AS lessons
           FROM learning_modules m LEFT JOIN learning_lessons l ON l.module_id=m.id AND l.status='published'
           WHERE m.track_id=$1`, [adminTrackMatch[1]],
        );
        if (!content.rows[0]?.modules || !content.rows[0]?.lessons) return json(res, 409, { error: "Add at least one module and one published lesson before publishing.", requestId });
      }
      const updated = await pool.query(
        `UPDATE learning_tracks SET status=$1,published_at=CASE WHEN $1='published' THEN COALESCE(published_at,now()) ELSE NULL END
         WHERE id=$2 RETURNING id,slug,title,status,published_at AS "publishedAt"`,
        [input.status,adminTrackMatch[1]],
      );
      return json(res, updated.rowCount ? 200 : 404, updated.rowCount ? { track: updated.rows[0] } : { error: "Learning path not found", requestId });
    }

    const adminModuleMatch = url.pathname.match(/^\/v1\/admin\/learning\/tracks\/([0-9a-f-]{36})\/modules$/i);
    if (adminModuleMatch && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      if (!text(input.title,2,160) || !Number.isInteger(input.position) || input.position < 1) return json(res,400,{error:"Valid title and positive position are required.",requestId});
      const created = await pool.query(
        `INSERT INTO learning_modules(id,track_id,title,summary,position)
         SELECT $1,id,$3,$4,$5 FROM learning_tracks WHERE id=$2 AND status='draft'
         RETURNING id,track_id AS "trackId",title,summary,position`,
        [randomUUID(),adminModuleMatch[1],input.title.trim(),input.summary ?? null,input.position],
      );
      return json(res,created.rowCount?201:404,created.rowCount?{module:created.rows[0]}:{error:"Draft learning path not found",requestId});
    }

    const adminLessonMatch = url.pathname.match(/^\/v1\/admin\/learning\/modules\/([0-9a-f-]{36})\/lessons$/i);
    if (adminLessonMatch && method === "POST") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      const blocks = input.contentBlocks ?? [];
      if (!text(input.slug,2,120) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug) || !text(input.title,2,180) ||
          !Array.isArray(blocks) || blocks.length > 100 || !Number.isInteger(input.position) || input.position < 1 ||
          (input.estimatedMinutes !== undefined && (!Number.isInteger(input.estimatedMinutes) || input.estimatedMinutes < 1))) {
        return json(res,400,{error:"Invalid lesson details or content blocks.",requestId});
      }
      const created = await pool.query(
        `INSERT INTO learning_lessons(id,track_id,module_id,slug,title,summary,content_blocks,estimated_minutes,position)
         SELECT $1,m.track_id,m.id,$3,$4,$5,$6::jsonb,$7,$8 FROM learning_modules m
         JOIN learning_tracks t ON t.id=m.track_id WHERE m.id=$2 AND t.status='draft'
         RETURNING id,track_id AS "trackId",module_id AS "moduleId",slug,title,summary,content_blocks AS "contentBlocks",status,position`,
        [randomUUID(),adminLessonMatch[1],input.slug,input.title.trim(),input.summary ?? null,JSON.stringify(blocks),input.estimatedMinutes ?? null,input.position],
      );
      return json(res,created.rowCount?201:404,created.rowCount?{lesson:created.rows[0]}:{error:"Module in a draft learning path not found",requestId});
    }

    const adminLessonPublishMatch = url.pathname.match(/^\/v1\/admin\/learning\/lessons\/([0-9a-f-]{36})$/i);
    if (adminLessonPublishMatch && method === "PATCH") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res,403,{error:"Platform administrator access required",requestId});
      const input = await body(req);
      if (!["draft","published","archived"].includes(input.status)) return json(res,400,{error:"A valid lesson status is required.",requestId});
      const updated = await pool.query(
        `UPDATE learning_lessons SET status=$1,published_at=CASE WHEN $1='published' THEN COALESCE(published_at,now()) ELSE NULL END
         WHERE id=$2 AND EXISTS(SELECT 1 FROM learning_tracks t WHERE t.id=learning_lessons.track_id AND t.status='draft')
         RETURNING id,slug,title,status,published_at AS "publishedAt"`,
        [input.status,adminLessonPublishMatch[1]],
      );
      return json(res,updated.rowCount?200:404,updated.rowCount?{lesson:updated.rows[0]}:{error:"Lesson not found or parent path is not draft",requestId});
    }


    // Assessment consent is version-specific; a material document update requires fresh acceptance.
    if (method === "GET" && url.pathname === "/v1/career-discovery/consent") {
      const current = await requireSession(req);
      const accepted = await hasCurrentAssessmentConsent(current.user_id);
      return json(res, 200, {
        accepted,
        versions: { termsVersion: ASSESSMENT_TERMS_VERSION, privacyNoticeVersion: ASSESSMENT_PRIVACY_VERSION, acknowledgementVersion: ASSESSMENT_ACKNOWLEDGEMENT_VERSION },
        documents: { terms: "/legal/assessment-terms", privacy: "/legal/assessment-privacy" },
      });
    }

    if (method === "POST" && url.pathname === "/v1/career-discovery/consent") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      const locale = typeof input.locale === "string" && /^[a-z]{2}(?:-[A-Z]{2})?$/.test(input.locale) ? input.locale : "en";
      if (input.accepted !== true || input.termsVersion !== ASSESSMENT_TERMS_VERSION ||
          input.privacyNoticeVersion !== ASSESSMENT_PRIVACY_VERSION ||
          input.acknowledgementVersion !== ASSESSMENT_ACKNOWLEDGEMENT_VERSION) {
        return json(res, 400, { error: "Explicit acceptance of the current document versions is required.", code: "INVALID_CONSENT", requestId });
      }
      const saved = await pool.query(
        `INSERT INTO learner_assessment_consents(user_id,terms_version,privacy_notice_version,acknowledgement_version,accepted,locale)
         VALUES($1,$2,$3,$4,true,$5)
         ON CONFLICT(user_id,terms_version,privacy_notice_version,acknowledgement_version) DO NOTHING
         RETURNING accepted_at AS "acceptedAt"`,
        [current.user_id, ASSESSMENT_TERMS_VERSION, ASSESSMENT_PRIVACY_VERSION, ASSESSMENT_ACKNOWLEDGEMENT_VERSION, locale],
      );
      const existing = saved.rowCount ? saved.rows[0] : (await pool.query(
        `SELECT accepted_at AS "acceptedAt" FROM learner_assessment_consents
         WHERE user_id=$1 AND terms_version=$2 AND privacy_notice_version=$3 AND acknowledgement_version=$4`,
        [current.user_id, ASSESSMENT_TERMS_VERSION, ASSESSMENT_PRIVACY_VERSION, ASSESSMENT_ACKNOWLEDGEMENT_VERSION],
      )).rows[0];
      return json(res, 200, { accepted: true, acceptedAt: existing.acceptedAt, versions: { termsVersion: ASSESSMENT_TERMS_VERSION, privacyNoticeVersion: ASSESSMENT_PRIVACY_VERSION, acknowledgementVersion: ASSESSMENT_ACKNOWLEDGEMENT_VERSION } });
    }

    // Learner context is explicitly opt-in and scoped to the authenticated account.
    if (method === "GET" && url.pathname === "/v1/learning/context") {
      const current = await requireSession(req);
      const result = await pool.query(
        `SELECT primary_goal AS "primaryGoal", interest_areas AS "interestAreas",
          current_position AS "currentPosition", education_level AS "educationLevel",
          current_skill_levels AS "currentSkillLevels", weekly_learning_hours AS "weeklyLearningHours",
          monthly_learning_budget_minor AS "monthlyLearningBudgetMinor", currency_code AS "currencyCode",
          device_access AS "deviceAccess", internet_reliability AS "internetReliability",
          preferred_languages AS "preferredLanguages", location_region_code AS "locationRegionCode",
          constraints, risk_comfort AS "riskComfort", context_version AS "contextVersion",
          consented_at AS "consentedAt", updated_at AS "updatedAt"
         FROM learner_learning_contexts WHERE user_id=$1`,
        [current.user_id],
      );
      return json(res, 200, { context: result.rows[0] || null });
    }

    if (method === "PUT" && url.pathname === "/v1/learning/context") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const input = await body(req);
      if (!input || typeof input !== "object" || Array.isArray(input)) return json(res, 400, { error: "A learner context object is required.", code: "INVALID_LEARNER_CONTEXT", requestId });
      const goals = ["employment","entrepreneurship","freelancing","creator_digital_business","investing_trading_education","research_innovation","public_service","skilled_trade_services","social_impact","exploring"];
      const positions = ["school_student","college_student","working","unemployed","self_employed","business_owner","career_break","career_changer","unspecified"];
      const devices = ["mobile_only","computer_access","shared_device","none","unspecified"];
      const internet = ["limited","reliable","intermittent","offline_often","unspecified"];
      const risks = ["low","moderate","high","unspecified"];
      const isShortStringArray = (value, maxItems, maxLength) =>
        Array.isArray(value) && value.length <= maxItems &&
        value.every((item) => typeof item === "string" && item.trim().length > 0 && item.trim().length <= maxLength);
      const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
      const interests = input.interestAreas ?? [];
      const skills = input.currentSkillLevels ?? {};
      const languages = input.preferredLanguages ?? [];
      const constraints = input.constraints ?? [];
      const weeklyHours = input.weeklyLearningHours ?? null;
      const budgetMinor = input.monthlyLearningBudgetMinor ?? null;
      const currency = input.currencyCode ?? "INR";
      const education = input.educationLevel ?? "unspecified";
      const region = input.locationRegionCode ?? null;
      const skillEntries = isObject(skills) ? Object.entries(skills) : [];
      const validSkills = isObject(skills) && skillEntries.length <= 20 &&
        skillEntries.every(([key, value]) => /^[a-zA-Z0-9_-]{1,60}$/.test(key) &&
          ["not_started","beginner","intermediate","advanced","unknown"].includes(value));
      if (input.consentToContext !== true || !goals.includes(input.primaryGoal) ||
          !positions.includes(input.currentPosition ?? "unspecified") ||
          !devices.includes(input.deviceAccess ?? "unspecified") ||
          !internet.includes(input.internetReliability ?? "unspecified") ||
          !risks.includes(input.riskComfort ?? "unspecified") ||
          !isShortStringArray(interests, 10, 60) ||
          !isShortStringArray(languages, 8, 20) ||
          !isShortStringArray(constraints, 10, 100) ||
          !validSkills ||
          (weeklyHours !== null && (typeof weeklyHours !== "number" || !Number.isFinite(weeklyHours) || weeklyHours < 0 || weeklyHours > 168)) ||
          (budgetMinor !== null && (!Number.isSafeInteger(budgetMinor) || budgetMinor < 0 || budgetMinor > 1000000000000)) ||
          typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency) ||
          typeof education !== "string" || education.trim().length > 80 ||
          (region !== null && (typeof region !== "string" || !/^[A-Za-z0-9_-]{1,32}$/.test(region)))) {
        return json(res, 400, { error: "Invalid learner context or explicit context consent missing.", code: "INVALID_LEARNER_CONTEXT", requestId });
      }
      const result = await pool.query(
        `INSERT INTO learner_learning_contexts(
          user_id,primary_goal,interest_areas,current_position,education_level,current_skill_levels,
          weekly_learning_hours,monthly_learning_budget_minor,currency_code,device_access,
          internet_reliability,preferred_languages,location_region_code,constraints,risk_comfort,consented_at
        ) VALUES($1,$2,$3::jsonb,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12::jsonb,$13,$14::jsonb,$15,now())
        ON CONFLICT(user_id) DO UPDATE SET
          primary_goal=EXCLUDED.primary_goal, interest_areas=EXCLUDED.interest_areas,
          current_position=EXCLUDED.current_position, education_level=EXCLUDED.education_level,
          current_skill_levels=EXCLUDED.current_skill_levels, weekly_learning_hours=EXCLUDED.weekly_learning_hours,
          monthly_learning_budget_minor=EXCLUDED.monthly_learning_budget_minor, currency_code=EXCLUDED.currency_code,
          device_access=EXCLUDED.device_access, internet_reliability=EXCLUDED.internet_reliability,
          preferred_languages=EXCLUDED.preferred_languages, location_region_code=EXCLUDED.location_region_code,
          constraints=EXCLUDED.constraints, risk_comfort=EXCLUDED.risk_comfort,
          consented_at=now(), context_version=learner_learning_contexts.context_version+1, updated_at=now()
        RETURNING primary_goal AS "primaryGoal", interest_areas AS "interestAreas",
          current_position AS "currentPosition", education_level AS "educationLevel",
          current_skill_levels AS "currentSkillLevels", weekly_learning_hours AS "weeklyLearningHours",
          monthly_learning_budget_minor AS "monthlyLearningBudgetMinor", currency_code AS "currencyCode",
          device_access AS "deviceAccess", internet_reliability AS "internetReliability",
          preferred_languages AS "preferredLanguages", location_region_code AS "locationRegionCode",
          constraints, risk_comfort AS "riskComfort", context_version AS "contextVersion",
          consented_at AS "consentedAt", updated_at AS "updatedAt"`,
        [current.user_id,input.primaryGoal,JSON.stringify(interests),input.currentPosition ?? "unspecified",
          education.trim() || "unspecified",JSON.stringify(skills),weeklyHours,budgetMinor,currency,
          input.deviceAccess ?? "unspecified",input.internetReliability ?? "unspecified",
          JSON.stringify(languages),region,JSON.stringify(constraints),input.riskComfort ?? "unspecified"],
      );
      return json(res, 200, { context: result.rows[0], saved: true });
    }

    // Career Discovery: private, resumable assessment answers. New assessments use 35 questions; legacy snapshots remain supported.
    if (method === "POST" && url.pathname === "/v1/career-discovery/assessments") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      if (!(await hasCurrentAssessmentConsent(current.user_id))) return assessmentConsentRequired(res, requestId);
      const started = await transaction(async (client) => {
        const existing = await client.query(
          "SELECT id,status,total_questions AS \"totalQuestions\",created_at AS \"createdAt\",updated_at AS \"updatedAt\" FROM career_assessments WHERE user_id=$1 AND status='draft' ORDER BY created_at DESC LIMIT 1 FOR UPDATE",
          [current.user_id],
        );
        if (existing.rowCount) {
          await ensureAssessmentQuestionAssignments(client,existing.rows[0].id,current.user_id);
          return { assessment: existing.rows[0], resumed: true };
        }
        const created = await client.query(
          "INSERT INTO career_assessments(id,user_id) VALUES($1,$2) RETURNING id,status,total_questions AS \"totalQuestions\",created_at AS \"createdAt\",updated_at AS \"updatedAt\"",
          [randomUUID(),current.user_id],
        );
        await ensureAssessmentQuestionAssignments(client,created.rows[0].id,current.user_id);
        return { assessment: created.rows[0], resumed: false };
      });
      return json(res, started.resumed ? 200 : 201, started);
    }

    if (method === "GET" && url.pathname === "/v1/career-discovery/assessments/current") {
      const current = await requireSession(req);
      if (!(await hasCurrentAssessmentConsent(current.user_id))) return assessmentConsentRequired(res, requestId);
      const result = await pool.query(
        "SELECT id,status,total_questions AS \"totalQuestions\",submitted_at AS \"submittedAt\",result,created_at AS \"createdAt\",updated_at AS \"updatedAt\" FROM career_assessments WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",
        [current.user_id],
      );
      if (!result.rowCount) return json(res, 200, { assessment: null, answers: [] });
      const assessment = result.rows[0];
      const answers = await pool.query(
        "SELECT question_id AS \"questionId\",answer,is_skipped AS \"isSkipped\",updated_at AS \"updatedAt\" FROM career_assessment_answers WHERE assessment_id=$1 ORDER BY question_id",
        [assessment.id],
      );
      const questions = await loadAssessmentQuestions(pool,assessment.id);
      return json(res, 200, { assessment, answers: answers.rows, questions });
    }

    const careerAnswerMatch = url.pathname.match(/^\/v1\/career-discovery\/assessments\/([0-9a-f-]{36})\/answers\/(Q(?:00[1-9]|0[1-9][0-9]|1[01][0-9]|120))$/i);
    if (method === "PUT" && careerAnswerMatch) {
      assertSameOrigin(req);
      const current = await requireSession(req);
      if (!(await hasCurrentAssessmentConsent(current.user_id))) return assessmentConsentRequired(res, requestId);
      const input = await body(req);
      const questionId = careerAnswerMatch[2].toUpperCase();
      if (typeof input.isSkipped !== "boolean") return json(res, 400, { error: "isSkipped must be a boolean.", requestId });
      let encodedAnswer = null;
      if (!input.isSkipped) {
        if (!input.answer || !Number.isInteger(input.answer.optionIndex) || input.answer.optionIndex < 0 || input.answer.optionIndex > 3) return json(res, 400, { error: "answer.optionIndex must be an integer from 0 to 3.", requestId });
        try { encodedAnswer = JSON.stringify(input.answer); } catch { return json(res, 400, { error: "Answer must be valid JSON.", requestId }); }
        if (Buffer.byteLength(encodedAnswer, "utf8") > 4096) return json(res, 413, { error: "Answer is too large.", requestId });
      } else if (input.answer !== undefined && input.answer !== null) {
        return json(res, 400, { error: "Skipped answers cannot include answer content.", requestId });
      }
      const saved = await transaction(async (client) => {
        const assessment = await client.query(
          "SELECT id,total_questions FROM career_assessments WHERE id=$1 AND user_id=$2 AND status='draft' FOR UPDATE",
          [careerAnswerMatch[1], current.user_id],
        );
        if (!assessment.rowCount) return { error: "not_found" };
        const assignedQuestion = await client.query(
          "SELECT 1 FROM career_assessment_question_assignments WHERE assessment_id=$1 AND question_key=$2",
          [careerAnswerMatch[1],questionId],
        );
        if (!assignedQuestion.rowCount) return { error: "unassigned" };
        const existingAnswer = await client.query(
          "SELECT 1 FROM career_assessment_answers WHERE assessment_id=$1 AND question_id=$2",
          [careerAnswerMatch[1], questionId],
        );
        if (!existingAnswer.rowCount) {
          const total = await client.query("SELECT COUNT(*)::int AS total FROM career_assessment_answers WHERE assessment_id=$1", [careerAnswerMatch[1]]);
          if (total.rows[0].total >= assessment.rows[0].total_questions) return { error: "limit" };
        }
        await client.query(
          "INSERT INTO career_assessment_answers(assessment_id,question_id,answer,is_skipped) VALUES($1,$2,$3::jsonb,$4) ON CONFLICT(assessment_id,question_id) DO UPDATE SET answer=EXCLUDED.answer,is_skipped=EXCLUDED.is_skipped,updated_at=now()",
          [careerAnswerMatch[1], questionId, encodedAnswer, input.isSkipped],
        );
        const counts = await client.query(
          "SELECT COUNT(*) FILTER(WHERE NOT is_skipped)::int AS answered,COUNT(*) FILTER(WHERE is_skipped)::int AS skipped,COUNT(*)::int AS total FROM career_assessment_answers WHERE assessment_id=$1",
          [careerAnswerMatch[1]],
        );
        return counts.rows[0];
      });
      if (saved.error === "not_found") return json(res, 404, { error: "Draft assessment not found.", requestId });
      if (saved.error === "unassigned") return json(res, 400, { error: "This question is not assigned to the assessment.", code: "QUESTION_NOT_ASSIGNED", requestId });
      if (saved.error === "limit") return json(res, 409, { error: "The assessment already contains the maximum number of question responses.", requestId });
      return json(res, 200, { saved: true, counts: saved });
    }

    const careerSubmitMatch = url.pathname.match(/^\/v1\/career-discovery\/assessments\/([0-9a-f-]{36})\/submit$/i);
    if (method === "POST" && careerSubmitMatch) {
      assertSameOrigin(req);
      const current = await requireSession(req);
      if (!(await hasCurrentAssessmentConsent(current.user_id))) return assessmentConsentRequired(res, requestId);
      const submitted = await transaction(async (client) => {
        const assessment = await client.query(
          "SELECT id,status,total_questions FROM career_assessments WHERE id=$1 AND user_id=$2 FOR UPDATE",
          [careerSubmitMatch[1], current.user_id],
        );
        if (!assessment.rowCount) return { error: "not_found" };
        if (assessment.rows[0].status !== "draft") return { error: "closed" };
        const counts = await client.query(
          "SELECT COUNT(*) FILTER(WHERE NOT is_skipped)::int AS answered,COUNT(*) FILTER(WHERE is_skipped)::int AS skipped FROM career_assessment_answers WHERE assessment_id=$1",
          [careerSubmitMatch[1]],
        );
        const { answered, skipped } = counts.rows[0];
        const minimumAnswers = assessment.rows[0].total_questions === 120 ? 80 : 20;
        const maximumSkips = assessment.rows[0].total_questions - minimumAnswers;
        if (answered < minimumAnswers || skipped > maximumSkips || answered + skipped !== assessment.rows[0].total_questions) return { error: "incomplete", answered, skipped, minimumAnswers, maximumSkips };
        const answerRows = await client.query(
          "SELECT question_id AS \"questionId\",answer,is_skipped AS \"isSkipped\" FROM career_assessment_answers WHERE assessment_id=$1 ORDER BY question_id",
          [careerSubmitMatch[1]],
        );
        const learnerContext = await client.query(
          "SELECT primary_goal FROM learner_learning_contexts WHERE user_id=$1",
          [current.user_id],
        );
        const primaryGoal = learnerContext.rows[0]?.primary_goal || "exploring";
        const computedResult = scoreCareerAssessment(answerRows.rows, { primaryGoal });
        const savedResult = await client.query(
          "UPDATE career_assessments SET status='submitted',result=$2::jsonb,submitted_at=now(),updated_at=now() WHERE id=$1 RETURNING submitted_at AS \"submittedAt\"",
          [careerSubmitMatch[1], JSON.stringify(computedResult)],
        );
        return { answered, skipped, submittedAt: savedResult.rows[0].submittedAt, result: computedResult };
      });
      if (submitted.error === "not_found") return json(res, 404, { error: "Assessment not found.", requestId });
      if (submitted.error === "closed") return json(res, 409, { error: "This assessment has already been submitted.", requestId });
      if (submitted.error === "incomplete") return json(res, 409, { error: `Answer at least ${submitted.minimumAnswers} questions and skip no more than ${submitted.maximumSkips} before submitting.`, answered: submitted.answered, skipped: submitted.skipped, requestId });
      return json(res, 200, { success: true, assessment: { status: "submitted", ...submitted } });
    }


    // Mission Sky Resource Engine R2: platform-admin import, review queue and publish gate.
    if (method === "GET" && url.pathname === "/v1/admin/learning/resources") {
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const reviewStatus = url.searchParams.get("reviewStatus");
      const allowedStatuses = ["pending_review", "approved", "rejected"];
      if (reviewStatus && !allowedStatuses.includes(reviewStatus)) return json(res, 400, { error: "Invalid reviewStatus filter.", requestId });
      const result = await pool.query(
        `SELECT r.id,r.resource_key AS "resourceKey",r.resource_type AS "resourceType",r.title,r.summary,
          r.canonical_url AS url,r.language_codes AS "languageCodes",r.topic_tags AS "topicTags",
          r.goal_types AS "goalTypes",r.skill_tags AS "skillTags",r.difficulty,r.cost_model AS "costModel",
          r.freshness_status AS "freshnessStatus",r.review_status AS "reviewStatus",r.is_published AS "isPublished",
          r.source_record_url AS "sourceRecordUrl",r.source_license AS "sourceLicense",
          r.review_note AS "reviewNote",r.created_at AS "createdAt",p.display_name AS "providerName",
          p.provider_key AS "providerKey",p.website_url AS "providerWebsite"
         FROM learning_resources r JOIN learning_resource_providers p ON p.id=r.provider_id
         WHERE ($1::text IS NULL OR r.review_status=$1)
         ORDER BY CASE r.review_status WHEN 'pending_review' THEN 0 WHEN 'rejected' THEN 1 ELSE 2 END,
                  r.created_at DESC LIMIT 500`,
        [reviewStatus || null],
      );
      const counts = await pool.query(
        `SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER(WHERE review_status='pending_review')::int AS pending,
          COUNT(*) FILTER(WHERE review_status='approved' AND is_published)::int AS published,
          COUNT(*) FILTER(WHERE review_status='rejected')::int AS rejected
         FROM learning_resources`,
      );
      return json(res, 200, { resources: result.rows, counts: counts.rows[0] });
    }

    if (method === "POST" && url.pathname === "/v1/admin/learning/resources/import") {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      if (!text(input.sourceLabel, 2, 160) || !Array.isArray(input.resources) ||
          input.resources.length < 1 || input.resources.length > 500) {
        return json(res, 400, { error: "Provide a source label and between 1 and 500 resource rows.", requestId });
      }
      const imported = await transaction(async (client) => {
        const batchId = randomUUID();
        await client.query(
          "INSERT INTO learning_resource_import_batches(id,imported_by,source_label,submitted_count,status) VALUES($1,$2,$3,$4,'pending_review')",
          [batchId,current.user_id,input.sourceLabel.trim(),input.resources.length],
        );
        const seen = new Set();
        const accepted = [];
        const rejected = [];
        for (let index = 0; index < input.resources.length; index += 1) {
          const row = input.resources[index] || {};
          const providerKey = typeof row.providerKey === "string" ? row.providerKey.trim().toLowerCase() : "";
          const providerName = typeof row.providerName === "string" ? row.providerName.trim() : "";
          const resourceType = row.resourceType;
          const title = typeof row.title === "string" ? row.title.trim() : "";
          const summary = typeof row.summary === "string" ? row.summary.trim() : "";
          let canonicalUrl = "";
          let providerWebsite = "";
          let sourceRecordUrl = "";
          try {
            const parsed = new URL(String(row.url || ""));
            if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw new Error("Resource URL must be HTTPS without embedded credentials.");
            canonicalUrl = parsed.toString();
            const providerParsed = new URL(String(row.providerWebsite || ""));
            if (providerParsed.protocol !== "https:" || providerParsed.username || providerParsed.password) throw new Error("Provider website must be HTTPS.");
            providerWebsite = providerParsed.toString();
            if (row.sourceRecordUrl) {
              const sourceParsed = new URL(String(row.sourceRecordUrl));
              if (sourceParsed.protocol !== "https:" || sourceParsed.username || sourceParsed.password) throw new Error("Source evidence URL must be HTTPS.");
              sourceRecordUrl = sourceParsed.toString();
            }
          } catch (error) {
            rejected.push({ row: index + 1, reason: error.message || "Invalid URL." });
            continue;
          }
          const listField = (value) => Array.isArray(value) ? value.filter((v) => typeof v === "string").map((v) => v.trim()).filter(Boolean).slice(0, 30) :
            typeof value === "string" ? value.split(/[|;]/).map((v) => v.trim()).filter(Boolean).slice(0, 30) : [];
          const languages = listField(row.languageCodes);
          const topics = listField(row.topicTags);
          const goals = listField(row.goalTypes);
          const skills = listField(row.skillTags);
          const difficulty = ["beginner","intermediate","advanced","mixed","unspecified"].includes(row.difficulty) ? row.difficulty : "unspecified";
          const costModel = ["free","freemium","paid","scholarship","unknown"].includes(row.costModel) ? row.costModel : "unknown";
          if (!/^[a-z0-9][a-z0-9_-]{1,79}$/.test(providerKey) || !text(providerName,2,120) ||
              !["free_resource","enrollable_course"].includes(resourceType) ||
              !text(title,3,200) || !text(summary,10,1200) || languages.length === 0) {
            rejected.push({ row: index + 1, reason: "Required fields are missing or invalid (provider, type, title, summary, language)."});
            continue;
          }
          const normalizedUrl = canonicalUrl.toLowerCase();
          if (seen.has(normalizedUrl)) {
            rejected.push({ row: index + 1, reason: "Duplicate URL in this import batch." });
            continue;
          }
          seen.add(normalizedUrl);
          const duplicate = await client.query("SELECT id FROM learning_resources WHERE lower(canonical_url)=lower($1) LIMIT 1", [canonicalUrl]);
          if (duplicate.rowCount) {
            rejected.push({ row: index + 1, reason: "This URL already exists in the resource catalogue." });
            continue;
          }
          const provider = await client.query(
            `INSERT INTO learning_resource_providers(id,provider_key,display_name,website_url)
             VALUES($1,$2,$3,$4)
             ON CONFLICT(provider_key) DO UPDATE SET display_name=EXCLUDED.display_name,website_url=EXCLUDED.website_url,updated_at=now()
             RETURNING id`,
            [randomUUID(),providerKey,providerName,providerWebsite],
          );
          const created = await client.query(
            `INSERT INTO learning_resources(
              id,resource_key,provider_id,resource_type,title,summary,canonical_url,language_codes,
              topic_tags,goal_types,skill_tags,difficulty,cost_model,source_record_url,source_license,
              is_published,review_status
             ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,false,'pending_review')
             RETURNING id,title,resource_type AS "resourceType",canonical_url AS url,review_status AS "reviewStatus"`,
            [randomUUID(),`resource-${randomUUID()}`,provider.rows[0].id,resourceType,title,summary,canonicalUrl,languages,topics,goals,skills,difficulty,costModel,sourceRecordUrl || null,
             text(row.sourceLicense,1,500) ? row.sourceLicense.trim() : null],
          );
          accepted.push(created.rows[0]);
        }
        const status = rejected.length === 0 ? "validated" : accepted.length === 0 ? "rejected" : "partially_accepted";
        await client.query(
          "UPDATE learning_resource_import_batches SET accepted_count=$1,rejected_count=$2,status=$3 WHERE id=$4",
          [accepted.length,rejected.length,status,batchId],
        );
        return { batchId, submitted: input.resources.length, accepted, rejected, status };
      });
      return json(res, 201, imported);
    }

    const resourceReviewMatch = url.pathname.match(/^\/v1\/admin\/learning\/resources\/([0-9a-f-]{36})\/review$/i);
    if (method === "PATCH" && resourceReviewMatch) {
      assertSameOrigin(req);
      const current = await requireSession(req);
      const admin = await pool.query("SELECT 1 FROM platform_admins WHERE user_id=$1", [current.user_id]);
      if (!admin.rowCount) return json(res, 403, { error: "Platform administrator access required", requestId });
      const input = await body(req);
      if (!["approve","reject"].includes(input.decision) ||
          (input.reviewNote !== undefined && input.reviewNote !== "" && !text(input.reviewNote,1,1000))) {
        return json(res, 400, { error: "Choose approve or reject and provide a valid optional review note.", requestId });
      }
      if (input.decision === "approve") {
        const evidence = await pool.query(
          "SELECT source_record_url FROM learning_resources WHERE id=$1",
          [resourceReviewMatch[1]],
        );
        if (!evidence.rowCount) return json(res, 404, { error: "Resource not found.", requestId });
        if (!evidence.rows[0].source_record_url) return json(res, 409, { error: "Add an HTTPS source evidence URL before approving this resource.", requestId });
        const updated = await pool.query(
          `UPDATE learning_resources SET review_status='approved',reviewed_by=$2,reviewed_at=now(),
             review_note=$3,freshness_status='verified',last_verified_at=now(),verified_by=$2,
             review_due_at=now()+interval '90 days',is_published=true,updated_at=now()
           WHERE id=$1 AND review_status='pending_review'
           RETURNING id,title,review_status AS "reviewStatus",is_published AS "isPublished",
             freshness_status AS "freshnessStatus",last_verified_at AS "lastVerifiedAt"`,
          [resourceReviewMatch[1],current.user_id,input.reviewNote?.trim() || null],
        );
        return json(res,updated.rowCount ? 200 : 409,updated.rowCount ? { resource: updated.rows[0] } : { error: "Resource is not pending review or was already reviewed.", requestId });
      }
      const updated = await pool.query(
        `UPDATE learning_resources SET review_status='rejected',reviewed_by=$2,reviewed_at=now(),
           review_note=$3,is_published=false,updated_at=now()
         WHERE id=$1 AND review_status='pending_review'
         RETURNING id,title,review_status AS "reviewStatus",is_published AS "isPublished"`,
        [resourceReviewMatch[1],current.user_id,input.reviewNote?.trim() || null],
      );
      return json(res,updated.rowCount ? 200 : 409,updated.rowCount ? { resource: updated.rows[0] } : { error: "Resource is not pending review or was already reviewed.", requestId });
    }


    // Mission Sky Resource Engine R3: learner-facing catalogue. Draft and stale rows are never exposed.
    if (method === "GET" && url.pathname === "/v1/learning/resources") {
      const query = (url.searchParams.get("q") || "").trim().slice(0, 100);
      const resourceType = url.searchParams.get("type");
      const language = url.searchParams.get("language");
      const goal = url.searchParams.get("goal");
      const cost = url.searchParams.get("cost");
      const types = ["free_resource","enrollable_course"];
      const goals = ["employment","entrepreneurship","freelancing","creator_digital_business","investing_trading_education","research_innovation","public_service","skilled_trade_services","social_impact","exploring"];
      const costs = ["free","freemium","paid","scholarship","unknown"];
      if (resourceType && !types.includes(resourceType)) return json(res, 400, { error: "Invalid resource type filter.", requestId });
      if (language && !/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(language)) return json(res, 400, { error: "Invalid language filter.", requestId });
      if (goal && !goals.includes(goal)) return json(res, 400, { error: "Invalid goal filter.", requestId });
      if (cost && !costs.includes(cost)) return json(res, 400, { error: "Invalid cost filter.", requestId });
      const search = query ? `%${query.replace(/[%_]/g, "\\$&")}%` : null;
      const filters = [
        "r.is_published=true",
        "r.review_status='approved'",
        "r.freshness_status='verified'",
        "r.last_verified_at IS NOT NULL",
        "(r.review_due_at IS NULL OR r.review_due_at>now())",
        "r.source_record_url IS NOT NULL",
        "r.content_permission_status IN ('link_only','licensed')",
        "p.integration_status <> 'suspended'",
        "($1::text IS NULL OR r.resource_type=$1)",
        "($2::text IS NULL OR $2=ANY(r.language_codes))",
        "($3::text IS NULL OR $3=ANY(r.goal_types))",
        "($4::text IS NULL OR r.cost_model=$4)",
        "($5::text IS NULL OR r.title ILIKE $5 OR r.summary ILIKE $5 OR p.display_name ILIKE $5 OR array_to_string(r.topic_tags,' ') ILIKE $5 OR array_to_string(r.skill_tags,' ') ILIKE $5)",
      ].join(" AND ");
      const params = [resourceType || null,language || null,goal || null,cost || null,search];
      const [result, total] = await Promise.all([
        pool.query(
          `SELECT r.id,r.resource_key AS "resourceKey",r.resource_type AS "resourceType",r.title,r.summary,
            r.canonical_url AS url,r.language_codes AS "languageCodes",r.topic_tags AS "topicTags",
            r.goal_types AS "goalTypes",r.skill_tags AS "skillTags",r.difficulty,r.cost_model AS "costModel",
            r.certificate_available AS "certificateAvailable",r.last_verified_at AS "lastVerifiedAt",
            p.display_name AS "providerName",p.website_url AS "providerWebsite",
            p.integration_mode AS "integrationMode",p.integration_status AS "integrationStatus"
           FROM learning_resources r JOIN learning_resource_providers p ON p.id=r.provider_id
           WHERE ${filters}
           ORDER BY r.quality_score DESC NULLS LAST,r.title ASC LIMIT 100`,
          params,
        ),
        pool.query(`SELECT COUNT(*)::int AS total FROM learning_resources r JOIN learning_resource_providers p ON p.id=r.provider_id WHERE ${filters}`,params),
      ]);
      return json(res,200,{resources:result.rows,total:total.rows[0].total,limit:100,filters:{q:query,type:resourceType || null,language:language || null,goal:goal || null,cost:cost || null}});
    }

    return json(res, 404, { error: "Route not found", requestId });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : (error.code === "23505" ? 409 : 500);
    if (status >= 500) process.stderr.write(JSON.stringify({ level:"error", requestId, message:error.message }) + "\n");
    return json(res, status, { error: status >= 500 ? "Internal server error" : (status === 409 ? "A record with these details already exists." : error.message), requestId });
  }
}

const server = createServer((req,res) => { void handler(req,res); });
server.listen(PORT, "0.0.0.0", () => process.stdout.write(JSON.stringify({ event:"api_started", port:PORT }) + "\n"));
for (const signal of ["SIGTERM","SIGINT"]) process.on(signal, () => server.close(async () => { await pool.end(); process.exit(0); }));