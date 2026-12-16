-- Persistent rate limits for authentication endpoints. Keys are SHA-256 hashes, not raw IP/email values.
CREATE TABLE auth_rate_limits (
  key_hash BYTEA PRIMARY KEY CHECK (octet_length(key_hash)=32),
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  blocked_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX auth_rate_limits_blocked_idx ON auth_rate_limits(blocked_until) WHERE blocked_until IS NOT NULL;
