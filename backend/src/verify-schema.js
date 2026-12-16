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
];

try {
  const result = await pool.query(
    "SELECT name, to_regclass('public.' || name) IS NOT NULL AS exists FROM unnest($1::text[]) AS name",
    [required],
  );
  const missing = result.rows.filter((row) => !row.exists).map((row) => row.name);
  if (missing.length) throw new Error("Missing database tables: " + missing.join(", "));
  process.stdout.write(JSON.stringify({ event: "schema_verified", tables: required.length }) + "\n");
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
