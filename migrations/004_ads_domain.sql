-- Advertising domain entities, integrations, collaboration, and asynchronous work.
CREATE TABLE organization_invitations (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email_normalized TEXT NOT NULL CHECK (char_length(email_normalized) BETWEEN 5 AND 254),
  role TEXT NOT NULL CHECK (role IN ('admin', 'member', 'viewer')),
  token_hash BYTEA NOT NULL UNIQUE,
  invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);
CREATE UNIQUE INDEX organization_invitations_pending_unique_idx ON organization_invitations(organization_id, email_normalized) WHERE accepted_at IS NULL AND revoked_at IS NULL;
CREATE INDEX organization_invitations_expiry_idx ON organization_invitations(expires_at) WHERE accepted_at IS NULL AND revoked_at IS NULL;

CREATE TABLE ad_platform_accounts (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('meta', 'google', 'tiktok', 'linkedin')),
  external_account_id TEXT NOT NULL CHECK (char_length(external_account_id) BETWEEN 1 AND 200),
  account_name TEXT NOT NULL CHECK (char_length(account_name) BETWEEN 1 AND 160),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  timezone TEXT NOT NULL DEFAULT 'UTC',
  status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'paused', 'reconnect_required', 'disconnected')),
  credential_ciphertext BYTEA,
  credential_nonce BYTEA,
  credential_auth_tag BYTEA,
  credential_key_version SMALLINT,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, platform, external_account_id),
  CHECK ((credential_ciphertext IS NULL AND credential_nonce IS NULL AND credential_auth_tag IS NULL AND credential_key_version IS NULL) OR (credential_ciphertext IS NOT NULL AND credential_nonce IS NOT NULL AND credential_auth_tag IS NOT NULL AND credential_key_version > 0))
);
CREATE INDEX ad_platform_accounts_org_status_idx ON ad_platform_accounts(organization_id, status);
CREATE TRIGGER ad_platform_accounts_set_updated_at BEFORE UPDATE ON ad_platform_accounts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
ALTER TABLE campaigns ADD COLUMN ad_platform_account_id UUID REFERENCES ad_platform_accounts(id) ON DELETE SET NULL;
ALTER TABLE campaigns ADD COLUMN external_campaign_id TEXT;
ALTER TABLE campaigns ADD COLUMN sync_status TEXT NOT NULL DEFAULT 'local' CHECK (sync_status IN ('local', 'pending', 'synced', 'failed', 'conflict'));
CREATE INDEX campaigns_ad_platform_account_idx ON campaigns(ad_platform_account_id) WHERE ad_platform_account_id IS NOT NULL;

CREATE TABLE ad_groups (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  external_ad_group_id TEXT,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'archived')),
  bid_strategy TEXT,
  bid_amount NUMERIC(14,2) CHECK (bid_amount IS NULL OR bid_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, name),
  UNIQUE (id, campaign_id, organization_id)
);
CREATE INDEX ad_groups_campaign_status_idx ON ad_groups(campaign_id, status);
CREATE TRIGGER ad_groups_set_updated_at BEFORE UPDATE ON ad_groups FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE creatives (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  creative_type TEXT NOT NULL CHECK (creative_type IN ('image', 'video', 'carousel', 'text', 'responsive')),
  primary_text TEXT,
  headline TEXT,
  description TEXT,
  destination_url TEXT,
  storage_key TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX creatives_org_created_idx ON creatives(organization_id, created_at DESC);
CREATE TRIGGER creatives_set_updated_at BEFORE UPDATE ON creatives FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE ads (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  ad_group_id UUID NOT NULL,
  creative_id UUID REFERENCES creatives(id) ON DELETE SET NULL,
  external_ad_id TEXT,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 160),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed', 'archived')),
  destination_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (ad_group_id, campaign_id, organization_id) REFERENCES ad_groups(id, campaign_id, organization_id) ON DELETE CASCADE
);
CREATE INDEX ads_campaign_status_idx ON ads(campaign_id, status);
CREATE INDEX ads_ad_group_idx ON ads(ad_group_id);
CREATE TRIGGER ads_set_updated_at BEFORE UPDATE ON ads FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE ad_group_metrics (
  id UUID PRIMARY KEY,
  ad_group_id UUID NOT NULL REFERENCES ad_groups(id) ON DELETE CASCADE,
  bucket_start TIMESTAMPTZ NOT NULL,
  spend NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (spend >= 0),
  impressions BIGINT NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks BIGINT NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  conversions BIGINT NOT NULL DEFAULT 0 CHECK (conversions >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ad_group_id, bucket_start)
);
CREATE INDEX ad_group_metrics_bucket_idx ON ad_group_metrics(ad_group_id, bucket_start DESC);

CREATE TABLE ad_metrics (
  id UUID PRIMARY KEY,
  ad_id UUID NOT NULL REFERENCES ads(id) ON DELETE CASCADE,
  bucket_start TIMESTAMPTZ NOT NULL,
  spend NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (spend >= 0),
  impressions BIGINT NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks BIGINT NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  conversions BIGINT NOT NULL DEFAULT 0 CHECK (conversions >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ad_id, bucket_start)
);
CREATE INDEX ad_metrics_bucket_idx ON ad_metrics(ad_id, bucket_start DESC);

CREATE TABLE sync_jobs (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  ad_platform_account_id UUID REFERENCES ad_platform_accounts(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('account', 'campaign', 'ad_group', 'ad', 'metrics')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
  attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 20),
  available_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  error_code TEXT,
  error_message TEXT CHECK (error_message IS NULL OR char_length(error_message) <= 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX sync_jobs_queue_idx ON sync_jobs(status, available_at, created_at) WHERE status IN ('queued', 'failed');
CREATE INDEX sync_jobs_org_created_idx ON sync_jobs(organization_id, created_at DESC);
CREATE TRIGGER sync_jobs_set_updated_at BEFORE UPDATE ON sync_jobs FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE report_jobs (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('campaign_summary', 'performance', 'spend', 'conversion', 'custom')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'succeeded', 'failed', 'expired')),
  parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
  storage_key TEXT,
  error_message TEXT CHECK (error_message IS NULL OR char_length(error_message) <= 2000),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX report_jobs_org_created_idx ON report_jobs(organization_id, created_at DESC);
CREATE INDEX report_jobs_queue_idx ON report_jobs(status, created_at) WHERE status = 'queued';

CREATE TABLE organization_api_keys (
  id UUID PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  token_prefix TEXT NOT NULL CHECK (char_length(token_prefix) BETWEEN 6 AND 24),
  token_hash BYTEA NOT NULL UNIQUE,
  scopes TEXT[] NOT NULL DEFAULT '{}',
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX organization_api_keys_org_active_idx ON organization_api_keys(organization_id, created_at DESC) WHERE revoked_at IS NULL;
