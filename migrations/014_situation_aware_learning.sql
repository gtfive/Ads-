-- Milestone 46: situation-aware learning profiles and explainable recommendations.
-- Store only learner-provided context needed for suitability; preserve each assessment/recommendation snapshot.
CREATE TABLE learner_learning_contexts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  primary_goal TEXT NOT NULL CHECK (primary_goal IN (
    'employment','entrepreneurship','freelancing','creator_digital_business',
    'investing_trading_education','research_innovation','public_service',
    'skilled_trade_services','social_impact','exploring'
  )),
  interest_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  current_position TEXT NOT NULL DEFAULT 'unspecified'
    CHECK (current_position IN ('school_student','college_student','working','unemployed',
      'self_employed','business_owner','career_break','career_changer','unspecified')),
  education_level TEXT NOT NULL DEFAULT 'unspecified',
  current_skill_levels JSONB NOT NULL DEFAULT '{}'::jsonb,
  weekly_learning_hours NUMERIC(5,2) CHECK (weekly_learning_hours IS NULL OR weekly_learning_hours BETWEEN 0 AND 168),
  monthly_learning_budget_minor BIGINT CHECK (monthly_learning_budget_minor IS NULL OR monthly_learning_budget_minor >= 0),
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  device_access TEXT NOT NULL DEFAULT 'unspecified'
    CHECK (device_access IN ('mobile_only','computer_access','shared_device','none','unspecified')),
  internet_reliability TEXT NOT NULL DEFAULT 'unspecified'
    CHECK (internet_reliability IN ('limited','reliable','intermittent','offline_often','unspecified')),
  preferred_languages JSONB NOT NULL DEFAULT '[]'::jsonb,
  location_region_code TEXT,
  constraints JSONB NOT NULL DEFAULT '[]'::jsonb,
  risk_comfort TEXT NOT NULL DEFAULT 'unspecified'
    CHECK (risk_comfort IN ('low','moderate','high','unspecified')),
  consented_at TIMESTAMPTZ NOT NULL,
  context_version INTEGER NOT NULL DEFAULT 1 CHECK (context_version > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX learner_learning_contexts_goal_idx
  ON learner_learning_contexts(primary_goal, location_region_code);

CREATE TABLE learner_recommendation_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  context_id UUID NOT NULL REFERENCES learner_learning_contexts(id) ON DELETE RESTRICT,
  context_version INTEGER NOT NULL,
  recommendation_version TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','reviewed','published','superseded')),
  ranking_policy JSONB NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  published_at TIMESTAMPTZ
);
CREATE INDEX learner_recommendation_runs_user_idx
  ON learner_recommendation_runs(user_id, generated_at DESC);

CREATE TABLE learner_recommendation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID NOT NULL REFERENCES learner_recommendation_runs(id) ON DELETE CASCADE,
  pathway_id UUID REFERENCES career_pathways(id) ON DELETE RESTRICT,
  learning_track_id UUID REFERENCES learning_tracks(id) ON DELETE SET NULL,
  rank_position SMALLINT NOT NULL CHECK (rank_position > 0),
  suitability_score NUMERIC(5,2) NOT NULL CHECK (suitability_score BETWEEN 0 AND 100),
  confidence_score NUMERIC(5,2) NOT NULL CHECK (confidence_score BETWEEN 0 AND 100),
  fit_dimensions JSONB NOT NULL DEFAULT '{}'::jsonb,
  explanation JSONB NOT NULL,
  tradeoffs JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_cost_minor BIGINT CHECK (estimated_cost_minor IS NULL OR estimated_cost_minor >= 0),
  currency_code CHAR(3) NOT NULL DEFAULT 'INR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (run_id, rank_position),
  CHECK (pathway_id IS NOT NULL OR learning_track_id IS NOT NULL)
);
CREATE INDEX learner_recommendation_items_run_idx
  ON learner_recommendation_items(run_id, rank_position);

CREATE TRIGGER learner_learning_contexts_set_updated_at
  BEFORE UPDATE ON learner_learning_contexts FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMENT ON TABLE learner_learning_contexts IS
  'Learner-provided, consented context for matching pathways and learning resources to real-life constraints.';
COMMENT ON TABLE learner_recommendation_runs IS
  'Versioned recommendation snapshots; new context or policy creates a new run, never silently rewrites history.';
COMMENT ON TABLE learner_recommendation_items IS
  'Explainable ranked options with fit dimensions, tradeoffs, cost and confidence; popularity or salary alone is never the ranking policy.';
