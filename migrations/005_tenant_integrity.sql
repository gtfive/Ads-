-- Enforce tenant consistency at the database boundary, not only in API code.
ALTER TABLE ad_platform_accounts ADD CONSTRAINT ad_platform_accounts_id_org_unique UNIQUE (id, organization_id);
ALTER TABLE campaigns ADD CONSTRAINT campaigns_id_org_unique UNIQUE (id, organization_id);
ALTER TABLE campaigns DROP CONSTRAINT campaigns_ad_platform_account_id_fkey;
ALTER TABLE campaigns ADD CONSTRAINT campaigns_account_same_org_fk
  FOREIGN KEY (ad_platform_account_id, organization_id)
  REFERENCES ad_platform_accounts(id, organization_id)
  ON DELETE SET NULL (ad_platform_account_id);
CREATE UNIQUE INDEX campaigns_external_account_id_unique_idx
  ON campaigns(ad_platform_account_id, external_campaign_id)
  WHERE ad_platform_account_id IS NOT NULL AND external_campaign_id IS NOT NULL;

ALTER TABLE ad_groups DROP CONSTRAINT ad_groups_campaign_id_fkey;
ALTER TABLE ad_groups ADD CONSTRAINT ad_groups_campaign_same_org_fk
  FOREIGN KEY (campaign_id, organization_id)
  REFERENCES campaigns(id, organization_id)
  ON DELETE CASCADE;

ALTER TABLE creatives ADD CONSTRAINT creatives_id_org_unique UNIQUE (id, organization_id);
ALTER TABLE ads DROP CONSTRAINT ads_creative_id_fkey;
ALTER TABLE ads ADD CONSTRAINT ads_creative_same_org_fk
  FOREIGN KEY (creative_id, organization_id)
  REFERENCES creatives(id, organization_id)
  ON DELETE SET NULL (creative_id);
