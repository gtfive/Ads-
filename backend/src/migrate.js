import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./db.js";
const here = path.dirname(fileURLToPath(import.meta.url));
const migrationCandidates = [path.resolve(here, "../migrations"), path.resolve(here, "../../migrations")];
let migrationsDir;
for (const candidate of migrationCandidates) {
  try { await access(candidate); migrationsDir = candidate; break; } catch {}
}
if (!migrationsDir) throw new Error("Migrations directory not found in expected source or container paths");
try {
  await pool.query("CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())");
  const client = await pool.connect();
  let locked = false;
  try {
    await client.query("SELECT pg_advisory_lock(734920184)");
    locked = true;
    const files = (await readdir(migrationsDir)).filter((name) => /^\d+_[a-z0-9_]+\.sql$/.test(name)).sort();
    for (const file of files) {
      const sql = await readFile(path.join(migrationsDir, file), "utf8");
      const result = await client.query("SELECT checksum FROM schema_migrations WHERE version = $1", [file]);
      const expectedChecksum = (await client.query("SELECT md5($1) AS checksum", [sql])).rows[0].checksum;
      if (result.rowCount) {
        if (result.rows[0].checksum !== expectedChecksum) {
          throw new Error("Migration checksum mismatch for " + file + "; applied migrations must never be edited.");
        }
        continue;
      }
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations(version, checksum) VALUES ($1, md5($2))", [file, sql]);
        await client.query("COMMIT");
        process.stdout.write(JSON.stringify({ event: "migration_applied", version: file }) + "\n");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    if (locked) await client.query("SELECT pg_advisory_unlock(734920184)").catch(() => {});
    client.release();
  }
} catch (error) {
  process.stderr.write(JSON.stringify({ event: "migration_failed", message: error.message }) + "\n");
  process.exitCode = 1;
} finally { await pool.end(); }
