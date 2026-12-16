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

test("scores a complete 120-question assessment deterministically without inventing a goal", () => {
  const rows = makeRows();
  const first = scoreCareerAssessment(rows);
  assert.deepEqual(first, scoreCareerAssessment(rows));
  assert.equal(first.version, "career-discovery-v2");
  assert.equal(first.primaryGoal, null);
  assert.equal(first.goalSelectionRequired, true);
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

test("entrepreneurship and freelancing only return eligible independent pathways", () => {
  for (const goal of ["entrepreneurship", "freelancing"]) {
    const result = scoreCareerAssessment(makeRows(), goal);
    assert.equal(result.primaryGoal, goal);
    assert.equal(result.goalSelectionRequired, false);
    assert.ok(result.matches.length > 0);
    assert.ok(result.matches.every((match) => ["technology", "creative", "business", "finance"].includes(match.category)));
  }
  assert.equal(scoreCareerAssessment(makeRows(), "entrepreneurship").recommendationMode, "business_building");
  assert.equal(scoreCareerAssessment(makeRows(), "freelancing").recommendationMode, "independent_services");
});

test("creator and investing goals receive distinct modes and investing stays educational only", () => {
  const creator = scoreCareerAssessment(makeRows(), "creator_digital_business");
  assert.equal(creator.recommendationMode, "creator_and_digital_products");
  assert.ok(creator.matches.every((match) => ["creative", "business", "technology"].includes(match.category)));
  const investing = scoreCareerAssessment(makeRows(), "investing_trading_education");
  assert.equal(investing.recommendationMode, "financial_education_only");
  assert.ok(investing.matches.every((match) => match.category === "finance"));
  assert.match(investing.limitations.join(" "), /not an investment recommendation/i);
});

test("skilled trades do not receive unrelated job-category matches when evidence is insufficient", () => {
  const result = scoreCareerAssessment(makeRows(), "skilled_trade_services");
  assert.equal(result.recommendationMode, "practical_skills_assessment_required");
  assert.deepEqual(result.matches, []);
  assert.match(result.limitations.join(" "), /practical-skills/i);
});

test("rejects unsupported goals and invalid assessment payloads", () => {
  assert.throws(() => scoreCareerAssessment(makeRows(), "guaranteed-income"));
  assert.throws(() => scoreCareerAssessment(makeRows(79).slice(1)));
  const duplicate = makeRows();
  duplicate[1].questionId = duplicate[0].questionId;
  assert.throws(() => scoreCareerAssessment(duplicate));
  const invalid = makeRows();
  invalid[0].answer.optionIndex = 4;
  assert.throws(() => scoreCareerAssessment(invalid));
});
