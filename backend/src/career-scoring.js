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

// These are eligibility boundaries, not claims that a category guarantees an outcome.
const GOAL_POLICIES = {
  employment: { categories: CATEGORY_ORDER, mode: "employment_roles", guidance: "Employment-focused role exploration." },
  entrepreneurship: { categories: ["business", "technology", "creative", "finance"], mode: "business_building", guidance: "Business-building, product validation and venture skills; not a default job list." },
  freelancing: { categories: ["technology", "creative", "business", "finance"], mode: "independent_services", guidance: "Independent service and client-work pathways." },
  creator_digital_business: { categories: ["creative", "business", "technology"], mode: "creator_and_digital_products", guidance: "Audience, content, digital products and creator-business pathways." },
  investing_trading_education: { categories: ["finance"], mode: "financial_education_only", guidance: "Financial literacy and risk education only; no signals, trading instructions or return promises.", limitations: ["This result is educational and is not an investment recommendation."] },
  research_innovation: { categories: ["technology", "healthcare", "finance"], mode: "research_and_innovation", guidance: "Research, experimentation and innovation pathways." },
  public_service: { categories: ["government", "teaching", "healthcare"], mode: "public_service", guidance: "Public-service, education and community-facing pathways." },
  skilled_trade_services: { categories: [], mode: "practical_skills_assessment_required", guidance: "The current interest questionnaire cannot reliably distinguish skilled trades and practical services.", limitations: ["Complete a practical-skills and hands-on experience assessment before receiving trade-specific suggestions."] },
  social_impact: { categories: ["teaching", "healthcare", "government"], mode: "social_impact", guidance: "Community, education, health and public-benefit pathways." },
  exploring: { categories: CATEGORY_ORDER, mode: "exploration", guidance: "Explore multiple directions before choosing a primary goal." },
};

export function scoreCareerAssessment(rows, primaryGoal = null) {
  if (!Array.isArray(rows) || rows.length !== 120) throw new Error("A complete 120-question assessment is required.");
  if (primaryGoal !== null && !Object.hasOwn(GOAL_POLICIES, primaryGoal)) throw new Error("A supported primary goal is required.");
  const byQuestion = new Map();
  for (const row of rows) {
    const match = /^Q(\\d{3})$/.exec(row.questionId || "");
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
  const policy = primaryGoal ? GOAL_POLICIES[primaryGoal] : {
    categories: CATEGORY_ORDER,
    mode: "goal_not_selected",
    guidance: "No primary goal is saved. These are broad exploratory directions; choose a goal to receive goal-aligned pathways.",
    limitations: ["The learner has not selected a primary goal, so results are not goal-personalized."],
  };
  const eligible = new Set(policy.categories);
  const totalPoints = Object.entries(totals).reduce((sum, [category, points]) => sum + (eligible.has(category) ? points : 0), 0);
  const matches = CATEGORY_ORDER.filter((category) => eligible.has(category)).map((category) => ({
    category, title: CAREER_TITLES[category], points: totals[category],
    score: totalPoints ? Math.round((totals[category] / totalPoints) * 100) : 0,
    fit: "primary",
  })).sort((a, b) => b.score - a.score || CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
  return {
    version: "career-discovery-v2",
    primaryGoal,
    goalSelectionRequired: primaryGoal === null,
    recommendationMode: policy.mode,
    goalGuidance: policy.guidance,
    limitations: policy.limitations || [],
    totalQuestions: 120,
    answeredCount,
    skippedCount,
    categoryScores: totals,
    matches: matches.slice(0, 3),
  };
}
