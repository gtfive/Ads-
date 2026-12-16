import { pool } from "./db.js";

const required = [
  "users",
  "organizations",
  "organization_members",
  "campaigns",
  "campaign_metrics",
  "auth_sessions",
  "audit_logs",
  "idempotency_keys",
  "organization_invitations",
  "ad_platform_accounts",
  "ad_groups",
  "creatives",
  "ads",
  "ad_group_metrics",
  "ad_metrics",
  "sync_jobs",
  "report_jobs",
  "organization_api_keys",
  "schema_migrations",
  "auth_rate_limits",
  "platform_admins",
  "learning_tracks",
  "learning_modules",
  "learning_lessons",
  "learning_lesson_resources",
  "learning_enrollments",
  "learning_lesson_progress",
  "career_assessments",
  "career_assessment_answers",
  "phone_otp_challenges",
  "oauth_login_states",
  "oauth_accounts",
  "career_intelligence_sources",
  "career_pathways",
  "career_market_signals",
  "career_pathway_market_signals",
  "career_occupation_outlooks",
  "career_intelligence_refresh_runs",
  "learner_learning_contexts",
  "learner_recommendation_runs",
  "learner_recommendation_items",
];

try {
  const result = await pool.query(
    "SELECT name, to_regclass('public.' || name) IS NOT NULL AS exists FROM unnest($1::text[]) AS name",
    [required],
  );
  const missing = result.rows.filter((row) => !row.exists).map((row) => row.name);
  if (missing.length) throw new Error("Missing database tables: " + missing.join(", "));
  process.stdout.write(JSON.stringify({ event: "schema_verified", tables: required.length }) + "\n");

  const requiredSourceColumns = [
    "access_method",
    "data_format",
    "pathway_coverage",
    "coverage_notes",
    "terms_url",
    "terms_review_status",
    "terms_reviewed_at",
    "last_successful_fetch_at",
    "last_fetch_status",
    "source_quality_notes",
  ];
  const sourceColumns = await pool.query(
    "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'career_intelligence_sources' AND column_name = ANY($1::text[])",
    [requiredSourceColumns],
  );
  const presentSourceColumns = new Set(sourceColumns.rows.map((row) => row.column_name));
  const missingSourceColumns = requiredSourceColumns.filter((name) => !presentSourceColumns.has(name));
  if (missingSourceColumns.length) {
    throw new Error("Missing source governance columns: " + missingSourceColumns.join(", "));
  }
  process.stdout.write(JSON.stringify({ event: "source_governance_columns_verified", columns: requiredSourceColumns.length }) + "\n");

  const requiredSourceKeys = [
    "india_mospi_plfs_api",
    "india_ncs_occupation_shortage_index",
    "india_plfs_microdata_catalog",
    "global_ilostat",
    "global_oecd_employment_database",
    "india_msde_future_skills_report",
    "india_startup_india_portal",
    "india_udyam_msme_factsheet",
    "india_sebi_investor_education",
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
  if (unexpectedlyApproved.length) {
    throw new Error("Seeded sources must not be marked terms-verified without review: " + unexpectedlyApproved.join(", "));
  }
  process.stdout.write(JSON.stringify({ event: "intelligence_source_catalog_verified", sources: requiredSourceKeys.length }) + "\n");

  const requiredLearnerContextColumns = [
    "primary_goal", "interest_areas", "current_position", "weekly_learning_hours",
    "monthly_learning_budget_minor", "device_access", "internet_reliability",
    "preferred_languages", "constraints", "risk_comfort", "consented_at", "context_version",
  ];
  const learnerContextColumns = await pool.query(
    "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'learner_learning_contexts' AND column_name = ANY($1::text[])",
    [requiredLearnerContextColumns],
  );
  const presentLearnerContextColumns = new Set(learnerContextColumns.rows.map((row) => row.column_name));
  const missingLearnerContextColumns = requiredLearnerContextColumns.filter((name) => !presentLearnerContextColumns.has(name));
  if (missingLearnerContextColumns.length) {
    throw new Error("Missing learner context columns: " + missingLearnerContextColumns.join(", "));
  }
  process.stdout.write(JSON.stringify({ event: "situation_aware_learning_schema_verified", columns: requiredLearnerContextColumns.length }) + "\\n");

  const requiredConstraints = [
    "campaigns_account_same_org_fk",
    "ad_groups_campaign_same_org_fk",
    "ads_creative_same_org_fk",
  ];
  const constraints = await pool.query("SELECT conname FROM pg_constraint WHERE conname = ANY($1::text[])", [requiredConstraints]);
  const present = new Set(constraints.rows.map((row) => row.conname));
  const missingConstraints = requiredConstraints.filter((name) => !present.has(name));
  if (missingConstraints.length) throw new Error("Missing tenant integrity constraints: " + missingConstraints.join(", "));
  process.stdout.write(JSON.stringify({ event: "tenant_constraints_verified", constraints: requiredConstraints.length }) + "\n");
} finally {
  await pool.end();
}
