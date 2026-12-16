import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { pool } from "./db.js";
import { createSessionToken, sha256 } from "./security.js";

const port = 18083;
const baseUrl = `http://127.0.0.1:${port}`;
const origin = "http://localhost:3000";

async function waitForServer(child, outputRef) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`API exited early: ${outputRef.value}`);
    try { const response = await fetch(`${baseUrl}/health/ready`); if (response.ok) return; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`API did not become ready: ${outputRef.value}`);
}

async function register(email) {
  const response = await fetch(`${baseUrl}/v1/auth/register`, {
    method: "POST", headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ email, fullName: "Career Test User", password: "mission-sky-test-password-2026" }),
  });
  assert.equal(response.status, 201);
  return response.headers.get("set-cookie")?.split(";")[0];
}

test("Career Discovery assessment saves privately, resumes, validates submission and locks submitted answers", { timeout: 45000 }, async (t) => {
  const outputRef = { value: "" };
  const child = spawn(process.execPath, [new URL("./server.js", import.meta.url).pathname], {
    env: { ...process.env, PORT: String(port), NODE_ENV: "test", ALLOWED_ORIGINS: origin },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", (chunk) => { outputRef.value += chunk.toString(); });
  child.stderr.on("data", (chunk) => { outputRef.value += chunk.toString(); });
  t.after(async () => { if (child.exitCode === null) child.kill("SIGTERM"); await pool.end(); });
  await waitForServer(child, outputRef);

  const cookie = await register(`career-${randomUUID()}@example.test`);
  const headers = { cookie, origin, "content-type": "application/json" };

  const blockedStart = await fetch(`${baseUrl}/v1/career-discovery/assessments`, { method: "POST", headers, body: "{}" });
  assert.equal(blockedStart.status, 403);
  assert.equal((await blockedStart.json()).code, "ASSESSMENT_CONSENT_REQUIRED");
  const blockedCurrent = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  assert.equal(blockedCurrent.status, 403);

  const consentState = await fetch(`${baseUrl}/v1/career-discovery/consent`, { headers: { cookie } });
  assert.equal(consentState.status, 200);
  const consentVersions = (await consentState.json()).versions;
  const invalidConsent = await fetch(`${baseUrl}/v1/career-discovery/consent`, { method: "POST", headers, body: JSON.stringify({ ...consentVersions, accepted: false }) });
  assert.equal(invalidConsent.status, 400);
  const acceptedConsent = await fetch(`${baseUrl}/v1/career-discovery/consent`, { method: "POST", headers, body: JSON.stringify({ ...consentVersions, accepted: true, locale: "hi" }) });
  assert.equal(acceptedConsent.status, 200);
  assert.equal((await acceptedConsent.json()).accepted, true);

  // Milestone 54: learner context is account-private, validated and explicitly opt-in.
  const contextWithoutConsent = await fetch(`${baseUrl}/v1/learning/context`, { method: "PUT", headers, body: JSON.stringify({ primaryGoal: "entrepreneurship" }) });
  assert.equal(contextWithoutConsent.status, 400);
  const invalidContext = await fetch(`${baseUrl}/v1/learning/context`, {
    method: "PUT", headers,
    body: JSON.stringify({ consentToContext: true, primaryGoal: "employment", currentPosition: "unknown-role" }),
  });
  assert.equal(invalidContext.status, 400);
  const savedContext = await fetch(`${baseUrl}/v1/learning/context`, {
    method: "PUT", headers,
    body: JSON.stringify({
      consentToContext: true,
      primaryGoal: "entrepreneurship",
      interestAreas: ["AI tools", "digital products"],
      currentPosition: "working",
      educationLevel: "secondary",
      currentSkillLevels: { communication: "beginner" },
      weeklyLearningHours: 8,
      monthlyLearningBudgetMinor: null,
      currencyCode: "INR",
      deviceAccess: "mobile_only",
      internetReliability: "reliable",
      preferredLanguages: ["hi", "en"],
      constraints: ["limited study time"],
      riskComfort: "moderate",
    }),
  });
  assert.equal(savedContext.status, 200);
  const savedContextData = (await savedContext.json()).context;
  assert.equal(savedContextData.primaryGoal, "entrepreneurship");
  assert.equal(savedContextData.deviceAccess, "mobile_only");
  assert.equal(savedContextData.contextVersion, 1);
  const loadedContext = await fetch(`${baseUrl}/v1/learning/context`, { headers });
  assert.equal((await loadedContext.json()).context.primaryGoal, "entrepreneurship");
  const updatedContext = await fetch(`${baseUrl}/v1/learning/context`, {
    method: "PUT", headers,
    body: JSON.stringify({ consentToContext: true, primaryGoal: "freelancing" }),
  });
  assert.equal(updatedContext.status, 200);
  assert.equal((await updatedContext.json()).context.contextVersion, 2);
  const created = await fetch(`${baseUrl}/v1/career-discovery/assessments`, { method: "POST", headers, body: "{}" });
  assert.equal(created.status, 201);
  const assessment = (await created.json()).assessment;

  // Milestone 60: the server snapshots the exact question-bank versions for this assessment.
  const assignedQuestionsResponse = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  assert.equal(assignedQuestionsResponse.status, 200);
  const assignedQuestionsData = await assignedQuestionsResponse.json();
  assert.equal(assignedQuestionsData.questions.length, 120);
  assert.equal(assignedQuestionsData.questions[0].sequenceNumber, 1);
  assert.equal(assignedQuestionsData.questions[0].locale, "en");
  assert.ok(assignedQuestionsData.questions.every((question, index) => question.sequenceNumber === index + 1));
  assert.equal(new Set(assignedQuestionsData.questions.map((question) => question.questionKey)).size, 120);
  assert.ok(assignedQuestionsData.questions.some((question) => question.questionKey === "Q001"));
  assert.ok(assignedQuestionsData.questions.some((question) => question.questionKey === "Q120"));
  assert.ok(assignedQuestionsData.questions[0].selectionReason.includes("freelancing"));
  assert.equal(assignedQuestionsData.questions[0].dimension, "independent");

  // Milestone 42: reject malformed answer payloads without persisting them.
  const invalidAnswerPayloads = [
    { isSkipped: "false", answer: { optionIndex: 1 } },
    { isSkipped: false, answer: { optionIndex: -1 } },
    { isSkipped: false, answer: { optionIndex: 4 } },
    { isSkipped: false, answer: { optionIndex: 1.5 } },
    { isSkipped: false, answer: { optionIndex: "1" } },
    { isSkipped: true, answer: { optionIndex: 1 } },
    { isSkipped: false, answer: { optionIndex: 1, note: "x".repeat(4096) } },
  ];
  for (const payload of invalidAnswerPayloads) {
    const rejected = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/Q001`, {
      method: "PUT", headers, body: JSON.stringify(payload),
    });
    assert.ok([400, 413].includes(rejected.status), `Expected invalid answer rejection, got ${rejected.status}`);
  }
  const afterInvalidWrites = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  assert.equal((await afterInvalidWrites.json()).answers.length, 0);

  const resumed = await fetch(`${baseUrl}/v1/career-discovery/assessments`, { method: "POST", headers, body: "{}" });
  assert.equal(resumed.status, 200);
  assert.equal((await resumed.json()).assessment.id, assessment.id);
  const resumedQuestions = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  const resumedQuestionIds = (await resumedQuestions.json()).questions.map((question) => question.questionKey);
  assert.deepEqual(resumedQuestionIds, assignedQuestionsData.questions.map((question) => question.questionKey));

  const tooEarly = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/submit`, { method: "POST", headers, body: "{}" });
  assert.equal(tooEarly.status, 409);
  const invalidQuestion = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/FAKE`, { method: "PUT", headers, body: JSON.stringify({ answer: "invalid", isSkipped: false }) });
  assert.equal(invalidQuestion.status, 404);

  for (let i = 1; i <= 79; i += 1) {
    const saved = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/Q${String(i).padStart(3,"0")}`, {
      method: "PUT", headers, body: JSON.stringify({ answer: { optionIndex: i % 4 }, isSkipped: false }),
    });
    assert.equal(saved.status, 200);
    if (i === 1) {
      const lowercaseAlias = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/q001`, {
        method: "PUT", headers, body: JSON.stringify({ answer: { optionIndex: 1 }, isSkipped: false }),
      });
      assert.equal(lowercaseAlias.status, 200);
    }
  }
  const belowMinimumSubmit = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/submit`, { method: "POST", headers, body: "{}" });
  assert.equal(belowMinimumSubmit.status, 409);
  const belowMinimumData = await belowMinimumSubmit.json();
  assert.equal(belowMinimumData.answered, 79);
  assert.equal(belowMinimumData.skipped, 0);
  assert.match(belowMinimumData.error, /at least 80 questions/i);

  const boundaryAnswer = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/Q080`, {
    method: "PUT", headers, body: JSON.stringify({ answer: { optionIndex: 0 }, isSkipped: false }),
  });
  assert.equal(boundaryAnswer.status, 200);

  for (let i = 81; i <= 120; i += 1) {
    const saved = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/Q${String(i).padStart(3,"0")}`, {
      method: "PUT", headers, body: JSON.stringify({ isSkipped: true }),
    });
    assert.equal(saved.status, 200);
  }

  const current = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  assert.equal(current.status, 200);
  const currentData = await current.json();
  assert.equal(currentData.answers.length, 120);
  assert.equal(currentData.assessment.status, "draft");

  const submitted = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/submit`, { method: "POST", headers, body: "{}" });
  assert.equal(submitted.status, 200);
  const submitData = await submitted.json();
  assert.equal(submitData.assessment.answered, 80);
  assert.equal(submitData.assessment.skipped, 40);
  assert.equal(submitData.assessment.result.version, "career-discovery-v2");
  assert.equal(submitData.assessment.result.primaryGoal, "freelancing");
  assert.ok(submitData.assessment.result.matches.every((match) => ["creative", "technology", "finance", "business"].includes(match.category)));
  assert.equal(submitData.assessment.result.matches.length, 3);

  // Milestone 43: a submitted assessment cannot be submitted or rewritten again.
  const repeatedSubmit = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/submit`, {
    method: "POST", headers, body: "{}",
  });
  assert.equal(repeatedSubmit.status, 409);
  const persistedResult = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  assert.equal(persistedResult.status, 200);
  const persistedData = await persistedResult.json();
  assert.equal(persistedData.assessment.status, "submitted");
  assert.deepEqual(persistedData.assessment.result, submitData.assessment.result);
  assert.equal(persistedData.assessment.submittedAt, submitData.assessment.submittedAt);

  const locked = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/Q001`, {
    method: "PUT", headers, body: JSON.stringify({ answer: { optionIndex: 1 }, isSkipped: false }),
  });
  assert.equal(locked.status, 404);

  const outsiderId = randomUUID();
  const outsiderToken = createSessionToken();
  await pool.query(
    "INSERT INTO users(id,email,full_name,password_hash) VALUES($1,$2,$3,$4)",
    [outsiderId, `outsider-${randomUUID()}@example.test`, "Outsider", "test-only-not-used-for-login"],
  );
  await pool.query(
    "INSERT INTO auth_sessions(id,user_id,token_hash,expires_at) VALUES($1,$2,$3,now()+interval '1 day')",
    [randomUUID(), outsiderId, sha256(outsiderToken)],
  );
  const outsiderCookie = `ads_session=${encodeURIComponent(outsiderToken)}`;
  const outsiderContext = await fetch(`${baseUrl}/v1/learning/context`, { headers: { cookie: outsiderCookie } });
  assert.equal((await outsiderContext.json()).context, null);
  const outsiderHeaders = { cookie: outsiderCookie, origin, "content-type": "application/json" };
  const outsiderConsent = await fetch(`${baseUrl}/v1/career-discovery/consent`, { method: "POST", headers: outsiderHeaders, body: JSON.stringify({ ...consentVersions, accepted: true, locale: "en" }) });
  assert.equal(outsiderConsent.status, 200);

  const privateAssessment = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie: outsiderCookie } });
  assert.equal((await privateAssessment.json()).assessment, null);

  const crossUserAnswerWrite = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/answers/Q001`, {
    method: "PUT", headers: outsiderHeaders, body: JSON.stringify({ answer: { optionIndex: 2 }, isSkipped: false }),
  });
  assert.equal(crossUserAnswerWrite.status, 404);

  const crossUserSubmit = await fetch(`${baseUrl}/v1/career-discovery/assessments/${assessment.id}/submit`, {
    method: "POST", headers: outsiderHeaders, body: "{}",
  });
  assert.equal(crossUserSubmit.status, 404);

  const ownerStillSeesSubmission = await fetch(`${baseUrl}/v1/career-discovery/assessments/current`, { headers: { cookie } });
  assert.equal(ownerStillSeesSubmission.status, 200);
  const ownerData = await ownerStillSeesSubmission.json();
  assert.equal(ownerData.assessment.id, assessment.id);
  assert.equal(ownerData.assessment.status, "submitted");
  assert.equal(ownerData.answers.length, 120);
});