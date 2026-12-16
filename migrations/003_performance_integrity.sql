-- Query performance and additional integrity guarantees.
CREATE INDEX organization_members_user_org_idx ON organization_members(user_id, organization_id);
CREATE INDEX campaign_metrics_bucket_campaign_idx ON campaign_metrics(bucket_start DESC, campaign_id);
CREATE INDEX auth_sessions_expiry_cleanup_idx ON auth_sessions(expires_at) WHERE revoked_at IS NULL;
CREATE INDEX audit_logs_request_idx ON audit_logs(request_id) WHERE request_id IS NOT NULL;
ALTER TABLE idempotency_keys ADD CONSTRAINT idempotency_keys_expiry_check CHECK (expires_at > created_at);
ALTER TABLE campaigns ADD CONSTRAINT campaigns_currency_supported_check CHECK (currency IN ('INR', 'USD', 'EUR', 'GBP'));
