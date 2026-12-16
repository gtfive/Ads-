import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { pool } from "./db.js";

const port = 18085;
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

test("resource admin import is restricted, deduplicated and reviewed before publication", { timeout: 30000 }, async (t) => {
  child = spawn(process.execPath, [new URL("./server.js", import.meta.url).pathname], {
    env: { ...process.env, PORT: String(port), NODE_ENV: "test", ALLOWED_ORIGINS: origin },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => { output += chunk.toString(); });
  child.stderr.on("data", (chunk) => { output += chunk.toString(); });
  t.after(() => { if (child && child.exitCode === null) child.kill("SIGTERM"); });
  await waitForServer();

  const email = `resource-admin-${randomUUID()}@example.test`;
  const register = await fetch(`${baseUrl}/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email, fullName: "Resource Admin Test", password: "a-long-resource-admin-password" }),
  });
  assert.equal(register.status, 201);
  const account = await register.json();
  const cookie = register.headers.get("set-cookie")?.split(";")[0];
  assert.ok(cookie);
  const headers = { cookie, "content-type": "application/json", origin };

  const denied = await fetch(`${baseUrl}/v1/admin/learning/resources`, { headers });
  assert.equal(denied.status, 403);
  const deniedImport = await fetch(`${baseUrl}/v1/admin/learning/resources/import`, {
    method: "POST", headers, body: JSON.stringify({ sourceLabel: "not-admin", resources: [] }),
  });
  assert.equal(deniedImport.status, 403);

  await pool.query("INSERT INTO platform_admins(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING", [account.user.id]);

  const unique = randomUUID();
  const resourceUrl = `https://provider.example.test/${unique}`;
  const row = {
    providerKey: "resource-test-provider",
    providerName: "Resource Test Provider",
    providerWebsite: "https://provider.example.test",
    resourceType: "free_resource",
    title: "Verified test learning guide",
    summary: "A practical test guide used to verify the import workflow.",
    url: resourceUrl,
    languageCodes: ["en"],
    topicTags: ["testing"],
    goalTypes: ["exploring"],
    difficulty: "beginner",
    costModel: "free",
    sourceRecordUrl: `https://provider.example.test/source/${unique}`,
    sourceLicense: "Link only",
  };
  const imported = await fetch(`${baseUrl}/v1/admin/learning/resources/import`, {
    method: "POST", headers,
    body: JSON.stringify({ sourceLabel: "integration-test", resources: [row, row, { ...row, url: "http://insecure.example.test/path" }] }),
  });
  assert.equal(imported.status, 201, output);
  const result = await imported.json();
  assert.equal(result.accepted.length, 1);
  assert.equal(result.rejected.length, 2);
  assert.equal(result.status, "partially_accepted");

  const queue = await fetch(`${baseUrl}/v1/admin/learning/resources?reviewStatus=pending_review`, { headers });
  assert.equal(queue.status, 200);
  const queued = await queue.json();
  const pending = queued.resources.find((resource) => resource.url === resourceUrl);
  assert.ok(pending);
  assert.equal(pending.isPublished, false);

  const publicBeforeApproval = await fetch(`${baseUrl}/v1/learning/resources`);
  assert.equal(publicBeforeApproval.status, 200);
  assert.ok(!(await publicBeforeApproval.json()).resources.some((resource) => resource.id === pending.id));

  const approved = await fetch(`${baseUrl}/v1/admin/learning/resources/${pending.id}/review`, {
    method: "PATCH", headers,
    body: JSON.stringify({ decision: "approve", reviewNote: "Source checked in integration test." }),
  });
  assert.equal(approved.status, 200, output);
  const approvedResource = (await approved.json()).resource;
  assert.equal(approvedResource.reviewStatus, "approved");
  assert.equal(approvedResource.isPublished, true);
  assert.equal(approvedResource.freshnessStatus, "verified");

  const published = await fetch(`${baseUrl}/v1/admin/learning/resources?reviewStatus=approved`, { headers });
  assert.equal(published.status, 200);
  const publishedList = await published.json();
  assert.ok(publishedList.resources.some((resource) => resource.id === pending.id && resource.isPublished));

  const learnerCatalogue = await fetch(`${baseUrl}/v1/learning/resources?type=free_resource&language=en&goal=exploring&cost=free`);
  assert.equal(learnerCatalogue.status, 200);
  const learnerRows = (await learnerCatalogue.json()).resources;
  assert.ok(learnerRows.some((resource) => resource.id === pending.id));
  const invalidFilter = await fetch(`${baseUrl}/v1/learning/resources?type=job_listing`);
  assert.equal(invalidFilter.status, 400);
});
