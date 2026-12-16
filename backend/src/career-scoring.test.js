import test from "node:test";
import assert from "node:assert/strict";
import { scoreCareerAssessment } from "./career-scoring.js";

function makeRows(answered = 120) {
  return Array.from({ length: 120 }, (_, index) => ({
    questionId: `Q${String(index + 1).padStart(3, "0")}`,
    answer: index < answered ? { optionIndex: index % 4 } : null,
    isSkipped: index >= answered,
  }));
}

test("scores a complete 120-question assessment deterministically", () => {
  const rows = makeRows();
  const first = scoreCareerAssessment(rows);
  assert.deepEqual(first, scoreCareerAssessment(rows));
  assert.equal(first.totalQuestions, 120);
  assert.equal(first.answeredCount, 120);
  assert.equal(first.skippedCount, 0);
  assert.equal(first.matches.length, 3);
  assert.ok(first.matches[0].score >= first.matches[1].score);
});

test("skipped questions add no answer points and the 80-answer minimum is supported", () => {
  const result = scoreCareerAssessment(makeRows(80));
  assert.equal(result.answeredCount, 80);
  assert.equal(result.skippedCount, 40);
  assert.ok(Object.values(result.categoryScores).reduce((sum, value) => sum + value, 0) > 0);
});

test("entrepreneurship-first learners receive business-aligned pathways, not job-first categories", () => {
  const result = scoreCareerAssessment(makeRows(), { primaryGoal: "entrepreneurship" });
  assert.equal(result.primaryGoal, "entrepreneurship");
  assert.equal(result.goalCoverage, "matched");
  assert.ok(result.matches.length > 0);
  assert.ok(result.matches.every((match) => ["business", "technology", "creative", "finance"].includes(match.category)));
  assert.ok(result.matches.some((match) => match.category === "business" && match.fitMode === "primary"));
  assert.equal(result.matches[0].category, "business");
});

test("skilled-trade goal is not given unrelated recommendations when evidence coverage is missing", () => {
  const result = scoreCareerAssessment(makeRows(), { primaryGoal: "skilled_trade_services" });
  assert.equal(result.goalCoverage, "specialized_assessment_needed");
  assert.deepEqual(result.matches, []);
  assert.match(result.guidanceNote, /practical-skills assessment/i);
});

test("employment remains an explicit job-pathway goal", () => {
  const result = scoreCareerAssessment(makeRows(), { primaryGoal: "employment" });
  assert.equal(result.primaryGoal, "employment");
  assert.equal(result.matches.length, 3);
  assert.ok(result.matches.every((match) => match.fitMode === "primary"));
});

test("rejects incomplete, duplicate and invalid option data", () => {
  assert.throws(() => scoreCareerAssessment(makeRows(79).slice(1)));
  const duplicate = makeRows();
  duplicate[1].questionId = duplicate[0].questionId;
  assert.throws(() => scoreCareerAssessment(duplicate));
  const invalid = makeRows();
  invalid[0].answer.optionIndex = 4;
  assert.throws(() => scoreCareerAssessment(invalid));
});
