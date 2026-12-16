-- Phone number verification and one-time login challenges.
ALTER TABLE users ADD COLUMN phone_e164 TEXT;
ALTER TABLE users ADD COLUMN phone_verified_at TIMESTAMPTZ;
ALTER TABLE users ADD CONSTRAINT users_phone_e164_format CHECK (phone_e164 IS NULL OR phone_e164 ~ '^\\+[1-9][0-9]{7,14}$');
CREATE UNIQUE INDEX users_phone_e164_unique_idx ON users(phone_e164) WHERE phone_e164 IS NOT NULL;

CREATE TABLE phone_otp_challenges (
  id UUID PRIMARY KEY,
  phone_e164 TEXT NOT NULL CHECK (phone_e164 ~ '^\\+[1-9][0-9]{7,14}$'),
  code_hash BYTEA NOT NULL CHECK (octet_length(code_hash)=32),
  attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  CHECK (expires_at > created_at)
);
CREATE INDEX phone_otp_challenges_lookup_idx ON phone_otp_challenges(phone_e164,created_at DESC) WHERE consumed_at IS NULL;
CREATE INDEX phone_otp_challenges_expiry_idx ON phone_otp_challenges(expires_at);
