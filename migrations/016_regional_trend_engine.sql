-- Milestone 48: region-aware, evidence-backed trend snapshots.
-- This stores reviewed observations; it does not invent forecasts or treat raw counts as guarantees.
CREATE TABLE career_regions (
  region_code TEXT PRIMARY KEY,
  region_name TEXT NOT NULL,
  region_level TEXT NOT NULL CHECK (region_level IN ('country','state','district','city','global_region')),
  parent_region_code TEXT REFERENCES career_regions(region_code) ON DELETE RESTRICT,
  country_code CHAR(2),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (parent_region_code IS NULL OR parent_region_code <> region_code)
);

CREATE TABLE career_regional_trend_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES career_intelligence_sources(id) ON DELETE RESTRICT,
  region_code TEXT NOT NULL REFERENCES career_regions(region_code) ON DELETE RESTRICT,
  subject_type TEXT NOT NULL CHECK (subject_type IN ('occupation','skill','learning_topic','business_pathway','industry')),
  subject_key TEXT NOT NULL,
  subject_label TEXT NOT NULL,
  trend_type TEXT NOT NULL CHECK (trend_type IN (
    'demand','job_postings','wage','skill_demand','training_demand',
    'business_activity','competition','capital_access','technology_adoption',
    'regulatory_change','risk_context'
  )),
  value_numeric NUMERIC(16,4),
  value_text TEXT,
  unit TEXT,
  direction TEXT NOT NULL DEFAULT 'unknown' CHECK (direction IN ('rising','stable','falling','mixed','unknown')),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  source_published_at TIMESTAMPTZ,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  evidence_url TEXT NOT NULL,
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','verified','rejected')),
  limitations JSONB NOT NULL DEFAULT '[]'::jsonb,
  evidence_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start),
  CHECK (value_numeric IS NOT NULL OR value_text IS NOT NULL)
);
CREATE INDEX career_regional_trends_lookup_idx
  ON career_regional_trend_snapshots(region_code, subject_type, subject_key, trend_type, period_end DESC);
CREATE INDEX career_regional_trends_review_idx
  ON career_regional_trend_snapshots(review_status, observed_at DESC);

CREATE TABLE career_regional_trend_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  region_code TEXT NOT NULL REFERENCES career_regions(region_code) ON DELETE RESTRICT,
  subject_type TEXT NOT NULL CHECK (subject_type IN ('occupation','skill','learning_topic','business_pathway','industry')),
  subject_key TEXT NOT NULL,
  summary_version TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('rising','stable','falling','mixed','insufficient_evidence')),
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  evidence_count INTEGER NOT NULL CHECK (evidence_count >= 0),
  evidence_window_start DATE,
  evidence_window_end DATE,
  summary TEXT NOT NULL,
  limitations JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','in_review','approved','published','archived')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (region_code, subject_type, subject_key, summary_version),
  CHECK (evidence_window_end IS NULL OR evidence_window_start IS NULL OR evidence_window_end >= evidence_window_start),
  CHECK (status NOT IN ('approved','published') OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
);
CREATE INDEX career_regional_trend_summaries_public_idx
  ON career_regional_trend_summaries(region_code, subject_type, status, updated_at DESC);

CREATE TRIGGER career_regions_set_updated_at
  BEFORE UPDATE ON career_regions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER career_regional_trend_summaries_set_updated_at
  BEFORE UPDATE ON career_regional_trend_summaries FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMENT ON TABLE career_regional_trend_snapshots IS
  'Source-linked regional observations. Raw counts, registrations or postings must not be presented as guaranteed demand or income.';
COMMENT ON TABLE career_regional_trend_summaries IS
  'Human-reviewed, versioned summaries; insufficient evidence is an explicit outcome, not a reason to fabricate a trend.';
