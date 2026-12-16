-- Short-lived OAuth authorization state and provider identity links.
CREATE TABLE oauth_login_states (
  id UUID PRIMARY KEY,
  provider TEXT NOT NULL CHECK (provider IN ('google','facebook')),
  intent TEXT NOT NULL DEFAULT 'login' CHECK (intent IN ('login','link')),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES auth_sessions(id) ON DELETE CASCADE,
  state_hash BYTEA NOT NULL UNIQUE CHECK (octet_length(state_hash)=32),
  nonce_hash BYTEA NOT NULL CHECK (octet_length(nonce_hash)=32),
  verifier_ciphertext BYTEA,
  verifier_iv BYTEA,
  verifier_tag BYTEA,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  CHECK (expires_at > created_at),
  CHECK ((intent = 'link' AND user_id IS NOT NULL AND session_id IS NOT NULL) OR (intent = 'login' AND user_id IS NULL AND session_id IS NULL)),
  CHECK ((verifier_ciphertext IS NULL AND verifier_iv IS NULL AND verifier_tag IS NULL) OR
         (verifier_ciphertext IS NOT NULL AND verifier_iv IS NOT NULL AND verifier_tag IS NOT NULL))
);
CREATE INDEX oauth_login_states_expiry_idx ON oauth_login_states(expires_at) WHERE consumed_at IS NULL;

CREATE TABLE oauth_accounts (
  provider TEXT NOT NULL CHECK (provider IN ('google','facebook')),
  provider_user_id TEXT NOT NULL CHECK (char_length(provider_user_id) BETWEEN 1 AND 255),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_at_link TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (provider,provider_user_id),
  UNIQUE (user_id,provider)
);
CREATE INDEX oauth_accounts_user_idx ON oauth_accounts(user_id);
