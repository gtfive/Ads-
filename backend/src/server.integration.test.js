import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

const port = 18081;
const baseUrl = `http://127.0.0.1:${port}`;
const origin = "http://localhost:3000";
let child;
let output = "";

async function waitForServer() {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`API exited early: ${output}`);
    try {
      const response = await fetch(`${baseUrl}/health/ready`);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`API did not become ready: ${output}`);
}

test("API registration, tenant isolation, campaign lifecycle, and logout", { timeout: 30000 }, async (t) => {
  child = spawn(process.execPath, [new URL("./server.js", import.meta.url).pathname], {
    env: { ...process.env, PORT: String(port), NODE_ENV: "test", ALLOWED_ORIGINS: origin },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => { output += chunk.toString(); });
  child.stderr.on("data", (chunk) => { output += chunk.toString(); });
  t.after(() => { if (child && child.exitCode === null) child.kill("SIGTERM"); });
  await waitForServer();

  const email = `backend-test-${randomUUID()}@example.test`;
  const register = await fetch(`${baseUrl}/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email, fullName: "Backend Test", password: "a-long-integration-password" }),
  });
  assert.equal(register.status, 201);
  const registration = await register.json();
  const cookie = register.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  assert.equal(registration.user.email, email);
  assert.ok(registration.organizationId);


  const headers = { cookie, "content-type": "application/json", origin };
  const phone = "+919" + String(Date.now()).slice(-9);
  const otpSend = await fetch(`${baseUrl}/v1/auth/phone/send-otp`, {
    method: "POST", headers, body: JSON.stringify({ phone }),
  });
  assert.equal(otpSend.status, 200);
  assert.equal(Object.hasOwn(await otpSend.clone().json(), "otp"), false);
  const phoneLink = await fetch(`${baseUrl}/v1/auth/phone/link`, {
    method: "POST", headers, body: JSON.stringify({ phone, otp: "123456" }),
  });
  assert.equal(phoneLink.status, 200);
  const loginOtpSend = await fetch(`${baseUrl}/v1/auth/phone/send-otp`, {
    method: "POST", headers, body: JSON.stringify({ phone }),
  });
  assert.equal(loginOtpSend.status, 200);
  const wrongOtp = await fetch(`${baseUrl}/v1/auth/phone/verify-otp`, {
    method: "POST", headers, body: JSON.stringify({ phone, otp: "000000" }),
  });
  assert.equal(wrongOtp.status, 401);
  const phoneLogin = await fetch(`${baseUrl}/v1/auth/phone/verify-otp`, {
    method: "POST", headers, body: JSON.stringify({ phone, otp: "123456" }),
  });
  assert.equal(phoneLogin.status, 200);
  const phoneCookie = phoneLogin.headers.get("set-cookie")?.split(";")[0];
  assert.ok(phoneCookie);
  const phoneMe = await fetch(`${baseUrl}/v1/auth/me`, { headers: { cookie: phoneCookie } });
  assert.equal(phoneMe.status, 200);
  const replayOtp = await fetch(`${baseUrl}/v1/auth/phone/verify-otp`, {
    method: "POST", headers, body: JSON.stringify({ phone, otp: "123456" }),
  });
  assert.equal(replayOtp.status, 401);


  const googleLinkStart = await fetch(`${baseUrl}/v1/auth/oauth/google?intent=link`, { headers, redirect: "manual" });
  assert.equal(googleLinkStart.status, 302);
  const googleLinkState = new URL(googleLinkStart.headers.get("location")).searchParams.get("state");
  assert.ok(googleLinkState);
  const googleLinkCallback = await fetch(`${baseUrl}/v1/auth/oauth/google/callback?code=linked-google&state=${encodeURIComponent(googleLinkState)}`, { headers, redirect: "manual" });
  assert.equal(googleLinkCallback.status, 303);
  assert.match(googleLinkCallback.headers.get("location"), /providerLinked=google/);

  const googleLoginStart = await fetch(`${baseUrl}/v1/auth/oauth/google`, { redirect: "manual" });
  assert.equal(googleLoginStart.status, 302);
  const googleLoginState = new URL(googleLoginStart.headers.get("location")).searchParams.get("state");
  const googleLoginCallback = await fetch(`${baseUrl}/v1/auth/oauth/google/callback?code=linked-google&state=${encodeURIComponent(googleLoginState)}`, { redirect: "manual" });
  assert.equal(googleLoginCallback.status, 303);
  const googleCookie = googleLoginCallback.headers.get("set-cookie")?.split(";")[0];
  assert.ok(googleCookie);
  const googleMe = await fetch(`${baseUrl}/v1/auth/me`, { headers: { cookie: googleCookie } });
  assert.equal(googleMe.status, 200);
  assert.equal((await googleMe.json()).user.id, registration.user.id);
  const replayGoogleState = await fetch(`${baseUrl}/v1/auth/oauth/google/callback?code=linked-google&state=${encodeURIComponent(googleLoginState)}`, { redirect: "manual" });
  assert.equal(replayGoogleState.status, 303);
  assert.match(replayGoogleState.headers.get("location"), /authError=oauth_state_expired/);

  const facebookStart = await fetch(`${baseUrl}/v1/auth/oauth/facebook`, { redirect: "manual" });
  assert.equal(facebookStart.status, 302);
  const facebookState = new URL(facebookStart.headers.get("location")).searchParams.get("state");
  const facebookCallback = await fetch(`${baseUrl}/v1/auth/oauth/facebook/callback?code=new-facebook-user&state=${encodeURIComponent(facebookState)}`, { redirect: "manual" });
  assert.equal(facebookCallback.status, 303);
  const facebookCookie = facebookCallback.headers.get("set-cookie")?.split(";")[0];
  assert.ok(facebookCookie, `${facebookCallback.headers.get("location")} ${output}`);
  const facebookMe = await fetch(`${baseUrl}/v1/auth/me`, { headers: { cookie: facebookCookie } });
  assert.equal(facebookMe.status, 200);
  assert.match((await facebookMe.json()).user.email, /facebook-new-facebook-user@example\.test$/);

  const me = await fetch(`${baseUrl}/v1/auth/me`, { headers });
  assert.equal(me.status, 200);
  assert.equal((await me.json()).organizations[0].role, "owner");

  const create = await fetch(`${baseUrl}/v1/campaigns`, {
    method: "POST", headers,
    body: JSON.stringify({ organizationId: registration.organizationId, name: "Integration Campaign", objective: "conversions", budget: 1500, currency: "INR", startDate: "2026-12-13", channel: "Search" }),
  });
  assert.equal(create.status, 201);
  const created = (await create.json()).campaign;
  assert.equal(created.version, 1);

  const list = await fetch(`${baseUrl}/v1/campaigns?organizationId=${registration.organizationId}`, { headers });
  assert.equal(list.status, 200);
  assert.equal((await list.json()).campaigns.length, 1);

  const update = await fetch(`${baseUrl}/v1/campaigns/${created.id}`, {
    method: "PATCH", headers,
    body: JSON.stringify({ organizationId: registration.organizationId, expectedVersion: 1, status: "active" }),
  });
  assert.equal(update.status, 200);
  assert.equal((await update.json()).campaign.status, "active");

  const staleUpdate = await fetch(`${baseUrl}/v1/campaigns/${created.id}`, {
    method: "PATCH", headers,
    body: JSON.stringify({ organizationId: registration.organizationId, expectedVersion: 1, status: "paused" }),
  });
  assert.equal(staleUpdate.status, 409);

  const detail = await fetch(`${baseUrl}/v1/campaigns/${created.id}?organizationId=${registration.organizationId}`, { headers });
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).campaign.status, "active");

  const metrics = await fetch(`${baseUrl}/v1/campaigns/${created.id}/metrics?organizationId=${registration.organizationId}`, { headers });
  assert.equal(metrics.status, 200);
  assert.deepEqual((await metrics.json()).metrics, []);

  const overview = await fetch(`${baseUrl}/v1/overview?organizationId=${registration.organizationId}`, { headers });
  assert.equal(overview.status, 200);
  const summary = (await overview.json()).overview;
  assert.equal(summary.campaignCount, 1);
  assert.equal(summary.activeCount, 1);
  const inviteEmail = `invited-${randomUUID()}@example.test`;
  const inviteResponse = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/invitations`, {
    method: "POST", headers, body: JSON.stringify({ email: inviteEmail, role: "member" }),
  });
  assert.equal(inviteResponse.status, 201);
  const invitation = (await inviteResponse.json()).invitation;
  assert.ok(invitation.token);

  const inviteeRegister = await fetch(`${baseUrl}/v1/auth/register`, {
    method: "POST", headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email: inviteEmail, fullName: "Invited User", password: "another-long-test-password" }),
  });
  assert.equal(inviteeRegister.status, 201);
  const inviteeCookie = inviteeRegister.headers.get("set-cookie")?.split(";")[0];
  const acceptUnverified = await fetch(`${baseUrl}/v1/invitations/accept`, {
    method: "POST", headers: { cookie: inviteeCookie, "content-type": "application/json", origin },
    body: JSON.stringify({ token: invitation.token }),
  });
  assert.equal(acceptUnverified.status, 403);

  const revoke = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/invitations/${invitation.id}/revoke`, {
    method: "POST", headers,
  });
  assert.equal(revoke.status, 200);
  const accountCreate = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts`, {
    method: "POST", headers,
    body: JSON.stringify({ platform: "meta", externalAccountId: "act_test_123", accountName: "Test Ads Account", currency: "INR", timezone: "Asia/Kolkata" }),
  });
  assert.equal(accountCreate.status, 201);
  const adAccount = (await accountCreate.json()).account;
  assert.equal(adAccount.status, "disconnected");
  assert.equal(adAccount.platform, "meta");

  // A separate account must not cross the organization boundary, even with known IDs.
  const outsiderRegister = await fetch(`${baseUrl}/v1/auth/register`, {
    method: "POST", headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email: `outsider-${randomUUID()}@example.test`, fullName: "Outside User", password: "a-different-long-password" }),
  });
  assert.equal(outsiderRegister.status, 201);
  const outsiderCookie = outsiderRegister.headers.get("set-cookie")?.split(";")[0];
  const outsiderHeaders = { cookie: outsiderCookie, "content-type": "application/json", origin };

  const deniedRequests = [
    fetch(`${baseUrl}/v1/overview?organizationId=${registration.organizationId}`, { headers: outsiderHeaders }),
    fetch(`${baseUrl}/v1/campaigns?organizationId=${registration.organizationId}`, { headers: outsiderHeaders }),
    fetch(`${baseUrl}/v1/campaigns/${created.id}?organizationId=${registration.organizationId}`, { headers: outsiderHeaders }),
    fetch(`${baseUrl}/v1/campaigns/${created.id}/metrics?organizationId=${registration.organizationId}`, { headers: outsiderHeaders }),
    fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/invitations`, { headers: outsiderHeaders }),
    fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts`, { headers: outsiderHeaders }),
    fetch(`${baseUrl}/v1/campaigns`, { method: "POST", headers: outsiderHeaders, body: JSON.stringify({ organizationId: registration.organizationId, name: "Unauthorized", objective: "traffic", budget: 10, startDate: "2026-12-13" }) }),
    fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/invitations`, { method: "POST", headers: outsiderHeaders, body: JSON.stringify({ email: "attacker@example.test", role: "member" }) }),
    fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts/${adAccount.id}`, { method: "PATCH", headers: outsiderHeaders, body: JSON.stringify({ status: "paused" }) }),
    fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts/${adAccount.id}`, { method: "DELETE", headers: outsiderHeaders }),
  ];
  const deniedResponses = await Promise.all(deniedRequests);
  assert.deepEqual(deniedResponses.map((response) => response.status), [404, 404, 404, 404, 404, 404, 404, 404, 404, 404]);

  const accountList = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts`, { headers });
  assert.equal(accountList.status, 200);
  assert.equal((await accountList.json()).accounts.length, 1);

  const accountPause = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts/${adAccount.id}`, {
    method: "PATCH", headers, body: JSON.stringify({ status: "paused" }),
  });
  assert.equal(accountPause.status, 200);
  assert.equal((await accountPause.json()).account.status, "paused");

  const invalidConnect = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts/${adAccount.id}`, {
    method: "PATCH", headers, body: JSON.stringify({ status: "connected" }),
  });
  assert.equal(invalidConnect.status, 400);

  const accountDelete = await fetch(`${baseUrl}/v1/organizations/${registration.organizationId}/ad-platform-accounts/${adAccount.id}`, { method: "DELETE", headers });
  assert.equal(accountDelete.status, 200);

  const googleLogout = await fetch(`${baseUrl}/v1/auth/logout`, { method: "POST", headers: { ...headers, cookie: googleCookie } });
  assert.equal(googleLogout.status, 200);
  const facebookLogout = await fetch(`${baseUrl}/v1/auth/logout`, { method: "POST", headers: { ...headers, cookie: facebookCookie } });
  assert.equal(facebookLogout.status, 200);
  const phoneLogout = await fetch(`${baseUrl}/v1/auth/logout`, { method: "POST", headers: { ...headers, cookie: phoneCookie } });
  assert.equal(phoneLogout.status, 200);
  const logout = await fetch(`${baseUrl}/v1/auth/logout`, { method: "POST", headers });
  assert.equal(logout.status, 200);
  const afterLogout = await fetch(`${baseUrl}/v1/auth/me`, { headers: { cookie } });
  assert.equal(afterLogout.status, 401);
  const malformedCookie = await fetch(`${baseUrl}/v1/auth/me`, { headers: { cookie: "ads_session=%E0%A4%A" } });
  assert.equal(malformedCookie.status, 401);
});
