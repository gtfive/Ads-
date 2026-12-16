import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { pool } from "./db.js";

const port = 18082;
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

async function register(email, fullName) {
  const response = await fetch(`${baseUrl}/v1/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email, fullName, password: "mission-sky-test-password-2026" }),
  });
  assert.equal(response.status, 201);
  return { body: await response.json(), cookie: response.headers.get("set-cookie")?.split(";")[0] };
}

test("Learning Discovery admin publishing, enrollment, lesson progress, and ownership", { timeout: 45000 }, async (t) => {
  child = spawn(process.execPath, [new URL("./server.js", import.meta.url).pathname], {
    env: { ...process.env, PORT: String(port), NODE_ENV: "test", ALLOWED_ORIGINS: origin },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => { output += chunk.toString(); });
  child.stderr.on("data", (chunk) => { output += chunk.toString(); });
  t.after(async () => {
    if (child && child.exitCode === null) child.kill("SIGTERM");
    await pool.end();
  });
  await waitForServer();

  const admin = await register(`learning-admin-${randomUUID()}@example.test`, "Learning Admin");
  await pool.query("INSERT INTO platform_admins(user_id) VALUES($1)", [admin.body.user.id]);
  const adminHeaders = { cookie: admin.cookie, "content-type": "application/json", origin };

  const trackResponse = await fetch(`${baseUrl}/v1/admin/learning/tracks`, {
    method: "POST", headers: adminHeaders,
    body: JSON.stringify({
      slug: `test-track-${randomUUID().slice(0, 8)}`,
      title: "Learning API Test Track",
      summary: "A real test path for API integration.",
      description: "This content exists only in the automated integration test environment.",
      level: "beginner", category: "Testing", estimatedMinutes: 20,
    }),
  });
  assert.equal(trackResponse.status, 201);
  const track = (await trackResponse.json()).track;

  const moduleResponse = await fetch(`${baseUrl}/v1/admin/learning/tracks/${track.id}/modules`, {
    method: "POST", headers: adminHeaders,
    body: JSON.stringify({ title: "Test Module", summary: "Automated test module", position: 1 }),
  });
  assert.equal(moduleResponse.status, 201);
  const learningModule = (await moduleResponse.json()).module;

  const lessonResponse = await fetch(`${baseUrl}/v1/admin/learning/modules/${learningModule.id}/lessons`, {
    method: "POST", headers: adminHeaders,
    body: JSON.stringify({
      slug: "first-test-lesson", title: "First Test Lesson", summary: "Automated test lesson",
      contentBlocks: [{ type: "paragraph", text: "Test-only learning content." }],
      estimatedMinutes: 10, position: 1,
    }),
  });
  assert.equal(lessonResponse.status, 201);
  const lesson = (await lessonResponse.json()).lesson;

  const secondLessonResponse = await fetch(`${baseUrl}/v1/admin/learning/modules/${learningModule.id}/lessons`, {
    method: "POST", headers: adminHeaders,
    body: JSON.stringify({
      slug: "second-test-lesson", title: "Second Test Lesson", summary: "Second automated test lesson",
      contentBlocks: [{ type: "paragraph", text: "Second test-only learning content." }],
      estimatedMinutes: 10, position: 2,
    }),
  });
  assert.equal(secondLessonResponse.status, 201);
  const secondLesson = (await secondLessonResponse.json()).lesson;

  const resourceResponse = await fetch(`${baseUrl}/v1/admin/learning/lessons/${lesson.id}/resources`, {
    method: "POST", headers: adminHeaders,
    body: JSON.stringify({ title: "Test reference", url: "https://example.org/learning-test", resourceType: "documentation", attribution: "Automated test", licenseNote: "Test-only URL", position: 1 }),
  });
  assert.equal(resourceResponse.status, 201);

  const publishLesson = await fetch(`${baseUrl}/v1/admin/learning/lessons/${lesson.id}`, {
    method: "PATCH", headers: adminHeaders, body: JSON.stringify({ status: "published" }),
  });
  assert.equal(publishLesson.status, 200);
  const publishSecondLesson = await fetch(`${baseUrl}/v1/admin/learning/lessons/${secondLesson.id}`, {
    method: "PATCH", headers: adminHeaders, body: JSON.stringify({ status: "published" }),
  });
  assert.equal(publishSecondLesson.status, 200);
  const publishTrack = await fetch(`${baseUrl}/v1/admin/learning/tracks/${track.id}`, {
    method: "PATCH", headers: adminHeaders, body: JSON.stringify({ status: "published" }),
  });
  assert.equal(publishTrack.status, 200);

  const catalogue = await fetch(`${baseUrl}/v1/learning/tracks`);
  assert.equal(catalogue.status, 200);
  assert.ok((await catalogue.json()).tracks.some((item) => item.id === track.id));

  const detail = await fetch(`${baseUrl}/v1/learning/tracks/${track.slug}`);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).track.modules[0].lessons[0].id, lesson.id);

  const learner = await register(`learning-user-${randomUUID()}@example.test`, "Learning User");
  const learnerHeaders = { cookie: learner.cookie, "content-type": "application/json", origin };
  const enrollmentResponse = await fetch(`${baseUrl}/v1/learning/enrollments`, {
    method: "POST", headers: learnerHeaders, body: JSON.stringify({ trackId: track.id }),
  });
  assert.equal(enrollmentResponse.status, 201);
  const enrollment = (await enrollmentResponse.json()).enrollment;

  const duplicateEnrollment = await fetch(`${baseUrl}/v1/learning/enrollments`, {
    method: "POST", headers: learnerHeaders, body: JSON.stringify({ trackId: track.id }),
  });
  assert.equal(duplicateEnrollment.status, 201);
  assert.equal((await duplicateEnrollment.json()).enrollment.id, enrollment.id);

  const lessonRead = await fetch(`${baseUrl}/v1/learning/lessons/${lesson.id}`, { headers: learnerHeaders });
  assert.equal(lessonRead.status, 200);
  const lessonPayload = await lessonRead.json();
  assert.equal(lessonPayload.lesson.id, lesson.id);
  assert.equal(lessonPayload.resources.length, 1);


  const saved = await fetch(`${baseUrl}/v1/learning/enrollments/${enrollment.id}/lessons/${lesson.id}/progress`, {
    method: "PUT", headers: learnerHeaders, body: JSON.stringify({ status: "completed" }),
  });
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).enrollmentCompleted, false);

  const partialDashboard = await fetch(`${baseUrl}/v1/learning/enrollments`, { headers: learnerHeaders });
  assert.equal(partialDashboard.status, 200);
  const partialData = (await partialDashboard.json()).enrollments[0];
  assert.equal(partialData.completedLessons, 1);
  assert.equal(partialData.totalLessons, 2);
  assert.equal(partialData.progressPercent, 50);
  assert.equal(partialData.status, "active");

  const finishSecondLesson = await fetch(`${baseUrl}/v1/learning/enrollments/${enrollment.id}/lessons/${secondLesson.id}/progress`, {
    method: "PUT", headers: learnerHeaders, body: JSON.stringify({ status: "completed" }),
  });
  assert.equal(finishSecondLesson.status, 200);
  assert.equal((await finishSecondLesson.json()).enrollmentCompleted, true);

  const dashboard = await fetch(`${baseUrl}/v1/learning/enrollments`, { headers: learnerHeaders });
  assert.equal(dashboard.status, 200);
  const dashboardData = (await dashboard.json()).enrollments;
  assert.equal(dashboardData[0].completedLessons, 2);
  assert.equal(dashboardData[0].totalLessons, 2);
  assert.equal(dashboardData[0].progressPercent, 100);
  assert.equal(dashboardData[0].status, "completed");

  const progress = await fetch(`${baseUrl}/v1/learning/enrollments/${enrollment.id}/progress`, { headers: learnerHeaders });
  assert.equal(progress.status, 200);
  assert.equal((await progress.json()).progress[0].status, "completed");

  const outsider = await register(`learning-outsider-${randomUUID()}@example.test`, "Learning Outsider");
  const forbidden = await fetch(`${baseUrl}/v1/learning/enrollments/${enrollment.id}/progress`, {
    headers: { cookie: outsider.cookie },
  });
  assert.equal(forbidden.status, 404);

  const forbiddenWrite = await fetch(`${baseUrl}/v1/learning/enrollments/${enrollment.id}/lessons/${lesson.id}/progress`, {
    method: "PUT",
    headers: { cookie: outsider.cookie, "content-type": "application/json", origin },
    body: JSON.stringify({ status: "completed" }),
  });
  assert.equal(forbiddenWrite.status, 404);

  const nonAdmin = await fetch(`${baseUrl}/v1/admin/learning/tracks`, {
    method: "POST",
    headers: { cookie: learner.cookie, "content-type": "application/json", origin },
    body: JSON.stringify({}),
  });
  assert.equal(nonAdmin.status, 403);

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const failedLogin = await fetch(`${baseUrl}/v1/auth/login`, {
      method: "POST", headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ email: `rate-limit-${randomUUID()}@example.test`, password: "incorrect-password" }),
    });
    assert.equal(failedLogin.status, 401);
  }
  const limitedLogin = await fetch(`${baseUrl}/v1/auth/login`, {
    method: "POST", headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email: `rate-limit-${randomUUID()}@example.test`, password: "incorrect-password" }),
  });
  assert.equal(limitedLogin.status, 429);
});
