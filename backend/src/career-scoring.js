const QUESTION_SEEDS = [4,6,4,1,1,2,2,6,1,1,0,6,3,5,3,5,5,3,0,6,6,4,6,3,0,6,1,5,2,3,0,3,0,2,2,1,2,1,4,5,2,5,2,0,0,5,3,0,0,6,4,4,0,2,4,1,2,3,0,1,5,4,3,4,0,0,3,0,6,3,2,1,2,5,3,3,0,4,5,6,5,2,4,0,6,3,6,1,6,6,3,6,6,4,0,4,0,1,2,6,0,1,3,1,2,1,0,4,4,5,0,1,2,5,5,3,2,0,1,4];
const OPTION_POINTS = [
  { technology: 3, finance: 1 }, { creative: 3, business: 1 },
  { healthcare: 2, teaching: 2 }, { government: 2, finance: 2 },
  { business: 3, creative: 1 }, { healthcare: 3, technology: 1 },
  { finance: 3, government: 1 },
];
const CAREER_TITLES = {
  technology: "Technology & AI", creative: "Creative & Design",
  business: "Business & Entrepreneurship", healthcare: "Healthcare & Science",
  teaching: "Teaching & Social Service", government: "Government & Law",
  finance: "Finance & Analytics",
};
const CATEGORY_ORDER = Object.keys(CAREER_TITLES);
const GOAL_RULES = {
  employment: { primary: CATEGORY_ORDER, adjacent: [] },
  entrepreneurship: { primary: ["business"], adjacent: ["technology", "creative", "finance"] },
  freelancing: { primary: ["creative", "technology", "finance"], adjacent: ["business"] },
  creator_digital_business: { primary: ["creative", "business"], adjacent: ["technology"] },
  investing_trading_education: { primary: ["finance"], adjacent: ["technology"] },
  research_innovation: { primary: ["technology", "healthcare", "finance"], adjacent: ["creative"] },
  public_service: { primary: ["government", "teaching", "healthcare"], adjacent: ["finance"] },
  // The current interest assessment does not yet measure hands-on trade competencies.
  skilled_trade_services: { primary: [], adjacent: [] },
  social_impact: { primary: ["teaching", "healthcare", "government"], adjacent: ["creative", "business"] },
  exploring: { primary: CATEGORY_ORDER, adjacent: [] },
};


export function scoreCareerAssessment(rows, context = {}) {
  if (!Array.isArray(rows) || rows.length !== 120) throw new Error("A complete 120-question assessment is required.");
  const byQuestion = new Map();
  for (const row of rows) {
    const match = /^Q(\d{3})$/.exec(row.questionId || "");
    if (!match) throw new Error("Assessment contains an invalid question identifier.");
    const questionIndex = Number(match[1]) - 1;
    if (questionIndex < 0 || questionIndex >= 120 || byQuestion.has(questionIndex)) throw new Error("Assessment contains a duplicate or invalid question.");
    byQuestion.set(questionIndex, row);
  }
  const totals = Object.fromEntries(CATEGORY_ORDER.map((category) => [category, 0]));
  let answeredCount = 0;
  let skippedCount = 0;
  for (let questionIndex = 0; questionIndex < 120; questionIndex += 1) {
    const row = byQuestion.get(questionIndex);
    if (!row) throw new Error("Assessment is missing a question response.");
    if (row.isSkipped) { skippedCount += 1; continue; }
    const optionIndex = row.answer?.optionIndex;
    if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex > 3) throw new Error("Assessment contains an invalid answer option.");
    answeredCount += 1;
    const scoringOption = OPTION_POINTS[(QUESTION_SEEDS[questionIndex] + optionIndex) % OPTION_POINTS.length];
    for (const [category, points] of Object.entries(scoringOption)) totals[category] += points;
  }
  const primaryGoal = Object.hasOwn(GOAL_RULES, context.primaryGoal) ? context.primaryGoal : "exploring";
  const goalRule = GOAL_RULES[primaryGoal];
  const eligible = [...goalRule.primary, ...goalRule.adjacent];
  const eligiblePoints = eligible.reduce((sum, category) => sum + totals[category], 0);
  const rankedMatches = eligible.map((category) => ({
    category, title: CAREER_TITLES[category], points: totals[category],
    score: eligiblePoints ? Math.round((totals[category] / eligiblePoints) * 100) : 0,
    fitMode: goalRule.primary.includes(category) ? "primary" : "adjacent",
  })).sort((a, b) => b.score - a.score || eligible.indexOf(a.category) - eligible.indexOf(b.category));
  const primaryMatch = rankedMatches.find((match) => match.fitMode === "primary");
  const matches = primaryMatch
    ? [primaryMatch, ...rankedMatches.filter((match) => match.category !== primaryMatch.category).slice(0, 2)]
    : rankedMatches.slice(0, 3);
  return {
    version: "career-discovery-v2",
    primaryGoal,
    goalCoverage: eligible.length ? "matched" : "specialized_assessment_needed",
    totalQuestions: 120,
    answeredCount,
    skippedCount,
    categoryScores: totals,
    matches: matches.slice(0, 3),
    guidanceNote: primaryGoal === "investing_trading_education"
      ? "Educational and risk-awareness pathways only; no trading signals or return promises."
      : primaryGoal === "skilled_trade_services"
        ? "A dedicated practical-skills assessment is needed before recommending specific trade pathways."
        : null,
  };
}
