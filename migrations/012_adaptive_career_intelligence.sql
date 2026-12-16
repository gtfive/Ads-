-- Milestone 44: evidence-backed foundation for adaptive, region-aware career intelligence.
-- Market signals are evidence inputs; they never directly retire careers or rewrite learner assessments.

CREATE TABLE career_intelligence_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_key TEXT NOT NULL UNIQUE,
  publisher TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('government','industry_report','job_market','education_provider','research','other')),
  base_url TEXT NOT NULL,
  geography_scope TEXT NOT NULL DEFAULT 'IN',
  trust_tier SMALLINT NOT NULL CHECK (trust_tier BETWEEN 1 AND 5),
  refresh_interval_days SMALLINT NOT NULL DEFAULT 90 CHECK (refresh_interval_days BETWEEN 1 AND 3650),
  licence_notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_checked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Learning Discovery supports multiple life/work pathways, not employment alone.
CREATE TABLE career_pathways (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pathway_key TEXT NOT NULL UNIQUE,
  pathway_type TEXT NOT NULL CHECK (pathway_type IN (
    'employment','entrepreneurship','freelancing','creator_digital_business',
    'investing_trading_education','research_innovation','public_service',
    'skilled_trade_services','social_impact'
  )),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  income_model TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low','moderate','high','variable')),
  suitability_dimensions JSONB NOT NULL DEFAULT '{}'::jsonb,
  resource_requirements JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE career_market_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES career_intelligence_sources(id) ON DELETE RESTRICT,
  occupation_code TEXT NOT NULL,
  occupation_title TEXT NOT NULL,
  region_code TEXT NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN ('demand_trend','job_postings','wage_trend','automation_exposure','skill_demand','training_demand')),
  signal_value NUMERIC(12,4) NOT NULL,
  signal_unit TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  source_published_at TIMESTAMPTZ,
  evidence_url TEXT NOT NULL,
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','verified','rejected')),
  evidence_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  collected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start)
);
CREATE INDEX career_market_signals_lookup_idx
  ON career_market_signals(region_code, occupation_code, signal_type, period_end DESC);
CREATE INDEX career_market_signals_review_idx
  ON career_market_signals(review_status, collected_at DESC);

-- Non-job pathways use their own market evidence (for example business demand,
-- freelance demand, creator monetization conditions and trading risk context).
CREATE TABLE career_pathway_market_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pathway_id UUID NOT NULL REFERENCES career_pathways(id) ON DELETE RESTRICT,
  source_id UUID NOT NULL REFERENCES career_intelligence_sources(id) ON DELETE RESTRICT,
  region_code TEXT NOT NULL,
  signal_type TEXT NOT NULL CHECK (signal_type IN (
    'market_demand','revenue_potential','skill_demand','capital_access',
    'competition_level','regulation_change','technology_shift','training_demand',
    'risk_context'
  )),
  signal_value NUMERIC(12,4) NOT NULL,
  signal_unit TEXT NOT NULL,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  source_published_at TIMESTAMPTZ,
  evidence_url TEXT NOT NULL,
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','verified','rejected')),
  evidence_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  collected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (period_end >= period_start)
);
CREATE INDEX career_pathway_market_signals_lookup_idx
  ON career_pathway_market_signals(pathway_id, region_code, signal_type, period_end DESC);
CREATE INDEX career_pathway_market_signals_review_idx
  ON career_pathway_market_signals(review_status, collected_at DESC);

CREATE TABLE career_occupation_outlooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  occupation_code TEXT NOT NULL,
  occupation_title TEXT NOT NULL,
  region_code TEXT NOT NULL,
  lifecycle_status TEXT NOT NULL CHECK (lifecycle_status IN ('emerging','evolving','stable','declining','insufficient_evidence')),
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  evidence_summary TEXT NOT NULL,
  effective_from DATE NOT NULL,
  effective_until DATE,
  review_status TEXT NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft','in_review','approved','published','archived')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (effective_until IS NULL OR effective_until >= effective_from),
  CHECK (review_status NOT IN ('approved','published') OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
);
CREATE INDEX career_occupation_outlooks_region_idx
  ON career_occupation_outlooks(region_code, lifecycle_status, effective_from DESC);
CREATE INDEX career_occupation_outlooks_review_idx
  ON career_occupation_outlooks(review_status, updated_at DESC);

CREATE TABLE career_intelligence_refresh_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES career_intelligence_sources(id) ON DELETE SET NULL,
  run_status TEXT NOT NULL CHECK (run_status IN ('queued','running','succeeded','partial','failed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  records_seen INTEGER NOT NULL DEFAULT 0 CHECK (records_seen >= 0),
  records_added INTEGER NOT NULL DEFAULT 0 CHECK (records_added >= 0),
  records_rejected INTEGER NOT NULL DEFAULT 0 CHECK (records_rejected >= 0),
  error_summary TEXT,
  CHECK ((run_status IN ('queued','running') AND finished_at IS NULL) OR (run_status IN ('succeeded','partial','failed') AND finished_at IS NOT NULL))
);
CREATE INDEX career_intelligence_refresh_runs_recent_idx
  ON career_intelligence_refresh_runs(started_at DESC);

CREATE TRIGGER career_intelligence_sources_set_updated_at
  BEFORE UPDATE ON career_intelligence_sources FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER career_pathways_set_updated_at
  BEFORE UPDATE ON career_pathways FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER career_occupation_outlooks_set_updated_at
  BEFORE UPDATE ON career_occupation_outlooks FOR EACH ROW EXECUTE FUNCTION set_updated_at();
