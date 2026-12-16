import { pool } from "./db.js";

const required = [
  "users", "organizations", "organization_members", "campaigns", "campaign_metrics",
  "auth_sessions", "audit_logs", "idempotency_keys", "organization_invitations",
  "ad_platform_accounts", "ad_groups", "creatives", "ads", "ad_group_metrics", "ad_metrics",
  "sync_jobs", "report_jobs", "organization_api_keys", "schema_migrations", "auth_rate_limits",
  "platform_admins", "learning_tracks", "learning_modules", "learning_lessons",
  "learning_lesson_resources", "learning_enrollments", "learning_lesson_progress",
  "career_assessments", "career_assessment_answers", "learner_assessment_consents",
  "phone_otp_challenges", "oauth_login_states", "oauth_accounts",
  "career_intelligence_sources", "career_pathways", "career_market_signals",
  "career_pathway_market_signals", "career_occupation_outlooks", "career_intelligence_refresh_runs",
  "learner_learning_contexts", "learner_recommendation_runs", "learner_recommendation_items",
  "career_regions", "career_regional_trend_snapshots", "career_regional_trend_summaries",
  "career_assessment_question_bank", "career_assessment_question_rules",
  "career_assessment_question_assignments", "learning_freshness_reviews",
  "career_recommendation_policies", "career_pathway_goal_eligibility",
];

try {
  const result = await pool.query(
    "SELECT name, to_regclass('public.' || name) IS NOT NULL AS exists FROM unnest($1::text[]) AS name",
    [required],
  );
  const missing = result.rows.filter((row) => !row.exists).map((row) => row.name);
  if (missing.length) throw new Error("Missing database tables: " + missing.join(", "));
  process.stdout.write(JSON.stringify({ event: "schema_verified", tables: required.length }) + "\n");

  const requiredColumnsByTable = {
    career_intelligence_sources: [
      "access_method", "data_format", "pathway_coverage", "coverage_notes", "terms_url",
      "terms_review_status", "terms_reviewed_at", "last_successful_fetch_at", "last_fetch_status",
      "source_quality_notes",
    ],
    learner_learning_contexts: [
      "primary_goal", "interest_areas", "current_position", "weekly_learning_hours",
      "monthly_learning_budget_minor", "device_access", "internet_reliability",
      "preferred_languages", "constraints", "risk_comfort", "consented_at", "context_version",
    ],
    learner_assessment_consents: [
      "user_id", "terms_version", "privacy_notice_version", "acknowledgement_version",
      "accepted", "accepted_at", "locale",
    ],
    career_regional_trend_snapshots: [
      "source_id", "region_code", "subject_type", "subject_key", "trend_type",
      "period_start", "period_end", "evidence_url", "confidence_score", "review_status",
    ],
    career_assessment_question_bank: [
      "question_key", "question_version", "locale", "question_type", "prompt",
      "allow_skip", "sensitivity_class", "is_active",
    ],
    career_assessment_question_rules: [
      "trigger_question_key", "trigger_question_version", "trigger_locale", "trigger_answer_match",
      "target_question_key", "target_question_version", "target_locale", "rationale",
    ],
    career_assessment_question_assignments: [
      "assessment_id", "question_key", "question_version", "locale", "sequence_number", "selection_reason",
    ],
    learning_tracks: [
      "content_version", "freshness_status", "last_reviewed_at", "next_review_at", "freshness_reviewed_by",
    ],
    learning_lesson_resources: [
      "verification_status", "terms_review_status", "source_published_at", "last_verified_at",
      "next_verification_at", "verification_note",
    ],
    learning_freshness_reviews: [
      "track_id", "resource_id", "review_scope", "outcome", "check_method", "terms_review_status",
      "checked_at", "next_review_at", "reviewed_by",
    ],
    career_recommendation_policies: [
      "policy_key", "policy_version", "status", "scoring_weights", "goal_alignment_rules",
      "evidence_freshness_rules", "fairness_guardrails", "reviewed_by", "reviewed_at",
    ],
    career_pathway_goal_eligibility: [
      "pathway_id", "goal_type", "fit_mode", "rationale", "status", "reviewed_by", "reviewed_at",
    ],
    learner_recommendation_runs: [
      "primary_goal_snapshot", "policy_id", "policy_version", "evidence_snapshot_at",
    ],
    learner_recommendation_items: [
      "goal_alignment_score", "feasibility_score", "evidence_quality_score", "freshness_score",
      "risk_fit_score", "prerequisite_gaps", "evidence_snapshot",
    ],
  };

  for (const [table, columns] of Object.entries(requiredColumnsByTable)) {
    const found = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 AND column_name = ANY($2::text[])",
      [table, columns],
    );
    const present = new Set(found.rows.map((row) => row.column_name));
    const missingColumns = columns.filter((column) => !present.has(column));
    if (missingColumns.length) throw new Error(`Missing columns on ${table}: ${missingColumns.join(", ")}`);
  }
  const adaptiveForeignKeys = await pool.query(
    `SELECT c.conrelid::regclass::text AS table_name, count(*)::int AS foreign_keys
       FROM pg_constraint c
      WHERE c.contype = 'f'
        AND c.conrelid IN ('career_assessment_question_rules'::regclass, 'career_assessment_question_assignments'::regclass)
      GROUP BY c.conrelid`,
  );
  const foreignKeysByTable = new Map(adaptiveForeignKeys.rows.map((row) => [row.table_name, row.foreign_keys]));
  if ((foreignKeysByTable.get("career_assessment_question_rules") || 0) < 2 ||
      (foreignKeysByTable.get("career_assessment_question_assignments") || 0) < 2) {
    throw new Error("Adaptive assessment rules and assignments must reference exact question versions and their owning assessment");
  }
  const seededQuestions = await pool.query(
    "SELECT COUNT(*)::int AS total FROM career_assessment_question_bank WHERE is_active=true AND locale='en' AND question_key ~ '^Q[0-9]{3} = await pool.query(
    "SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])",
    [["learning_resources_verified_requires_terms_chk", "learning_tracks_current_requires_review_chk"]],
  );
  const freshnessConstraintNames = new Set(freshnessGuardrails.rows.map((row) => row.conname));
  if (!freshnessConstraintNames.has("learning_resources_verified_requires_terms_chk") ||
      !freshnessConstraintNames.has("learning_tracks_current_requires_review_chk")) {
    throw new Error("Course freshness verification guardrails are missing");
  }

  const recommendationGuardrails = await pool.query(
    "SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])",
    [["learner_recommendation_policy_snapshot_chk", "career_pathway_goal_eligibility_pathway_id_goal_type_key"]],
  );
  const recommendationConstraintNames = new Set(recommendationGuardrails.rows.map((row) => row.conname));
  if (!recommendationConstraintNames.has("learner_recommendation_policy_snapshot_chk") ||
      !recommendationConstraintNames.has("career_pathway_goal_eligibility_pathway_id_goal_type_key")) {
    throw new Error("Personalized recommendation integrity guardrails are missing");
  }

  const requiredSourceKeys = [
    "india_mospi_plfs_api", "india_ncs_occupation_shortage_index", "india_plfs_microdata_catalog",
    "global_ilostat", "global_oecd_employment_database", "india_msde_future_skills_report",
    "india_startup_india_portal", "india_udyam_msme_factsheet", "india_sebi_investor_education",
    "global_wef_future_of_jobs",
  ];
  const sources = await pool.query(
    "SELECT source_key, terms_review_status FROM career_intelligence_sources WHERE source_key = ANY($1::text[])",
    [requiredSourceKeys],
  );
  const sourceByKey = new Map(sources.rows.map((row) => [row.source_key, row]));
  const missingSources = requiredSourceKeys.filter((key) => !sourceByKey.has(key));
  if (missingSources.length) throw new Error("Missing seeded intelligence sources: " + missingSources.join(", "));
  const unexpectedlyApproved = sources.rows
    .filter((row) => row.terms_review_status === "verified")
    .map((row) => row.source_key);
  if (unexpectedlyApproved.length) throw new Error("Seeded sources must not be marked terms-verified without review: " + unexpectedlyApproved.join(", "));
  process.stdout.write(JSON.stringify({ event: "intelligence_source_catalog_verified", sources: requiredSourceKeys.length }) + "\n");

  const requiredConstraints = [
    "campaigns_account_same_org_fk", "ad_groups_campaign_same_org_fk", "ads_creative_same_org_fk",
  ];
  const constraints = await pool.query("SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])", [requiredConstraints]);
  const present = new Set(constraints.rows.map((row) => row.conname));
  const missingConstraints = requiredConstraints.filter((name) => !present.has(name));
  if (missingConstraints.length) throw new Error("Missing tenant integrity constraints: " + missingConstraints.join(", "));
  process.stdout.write(JSON.stringify({ event: "tenant_constraints_verified", constraints: requiredConstraints.length }) + "\n");
} finally {
  await pool.end();
}
",
  );
  if (seededQuestions.rows[0].total < 120) throw new Error("Adaptive assessment question bank must contain at least 120 active English questions");
  process.stdout.write(JSON.stringify({ event: "learning_discovery_schema_contracts_verified", contracts: Object.keys(requiredColumnsByTable).length, adaptiveQuestionForeignKeys: 4, seededAssessmentQuestions: seededQuestions.rows[0].total }) + "\n");

  const freshnessGuardrails = await pool.query(
    "SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])",
    [["learning_resources_verified_requires_terms_chk", "learning_tracks_current_requires_review_chk"]],
  );
  const freshnessConstraintNames = new Set(freshnessGuardrails.rows.map((row) => row.conname));
  if (!freshnessConstraintNames.has("learning_resources_verified_requires_terms_chk") ||
      !freshnessConstraintNames.has("learning_tracks_current_requires_review_chk")) {
    throw new Error("Course freshness verification guardrails are missing");
  }

  const recommendationGuardrails = await pool.query(
    "SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])",
    [["learner_recommendation_policy_snapshot_chk", "career_pathway_goal_eligibility_pathway_id_goal_type_key"]],
  );
  const recommendationConstraintNames = new Set(recommendationGuardrails.rows.map((row) => row.conname));
  if (!recommendationConstraintNames.has("learner_recommendation_policy_snapshot_chk") ||
      !recommendationConstraintNames.has("career_pathway_goal_eligibility_pathway_id_goal_type_key")) {
    throw new Error("Personalized recommendation integrity guardrails are missing");
  }

  const requiredSourceKeys = [
    "india_mospi_plfs_api", "india_ncs_occupation_shortage_index", "india_plfs_microdata_catalog",
    "global_ilostat", "global_oecd_employment_database", "india_msde_future_skills_report",
    "india_startup_india_portal", "india_udyam_msme_factsheet", "india_sebi_investor_education",
    "global_wef_future_of_jobs",
  ];
  const sources = await pool.query(
    "SELECT source_key, terms_review_status FROM career_intelligence_sources WHERE source_key = ANY($1::text[])",
    [requiredSourceKeys],
  );
  const sourceByKey = new Map(sources.rows.map((row) => [row.source_key, row]));
  const missingSources = requiredSourceKeys.filter((key) => !sourceByKey.has(key));
  if (missingSources.length) throw new Error("Missing seeded intelligence sources: " + missingSources.join(", "));
  const unexpectedlyApproved = sources.rows
    .filter((row) => row.terms_review_status === "verified")
    .map((row) => row.source_key);
  if (unexpectedlyApproved.length) throw new Error("Seeded sources must not be marked terms-verified without review: " + unexpectedlyApproved.join(", "));
  process.stdout.write(JSON.stringify({ event: "intelligence_source_catalog_verified", sources: requiredSourceKeys.length }) + "\n");

  const requiredConstraints = [
    "campaigns_account_same_org_fk", "ad_groups_campaign_same_org_fk", "ads_creative_same_org_fk",
  ];
  const constraints = await pool.query("SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])", [requiredConstraints]);
  const present = new Set(constraints.rows.map((row) => row.conname));
  const missingConstraints = requiredConstraints.filter((name) => !present.has(name));
  if (missingConstraints.length) throw new Error("Missing tenant integrity constraints: " + missingConstraints.join(", "));
  process.stdout.write(JSON.stringify({ event: "tenant_constraints_verified", constraints: requiredConstraints.length }) + "\n");
} finally {
  await pool.end();
}
