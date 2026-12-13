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
];

try {
  const result = await pool.query(
    "SELECT name, to_regclass('public.' || name) IS NOT NULL AS exists FROM unnest($1::text[]) AS name",
    [required],
  );
  const missing = result.rows.filter((row) => !row.exists).map((row) => row.name);
  if (missing.length) throw new Error("Missing database tables: " + missing.join(", "));
  process.stdout.write(JSON.stringify({ event: "schema_verified", tables: required.length }) + "\n");
} finally {
  await pool.end();
}
