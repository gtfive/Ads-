-- Milestone 51: goal-aligned, explainable multi-pathway recommendation policy.
-- Policy records start in draft; this migration does not activate a ranking algorithm or publish recommendations.

CREATE TABLE career_recommendation_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_key TEXT NOT NULL,
  policy_version INTEGER NOT NULL CHECK (policy_version > 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','in_review','approved','active','retired')),
  scoring_weights JSONB NOT NULL CHECK (jsonb_typeof(scoring_weights) = 'object'),
  goal_alignment_rules JSONB NOT NULL CHECK (jsonb_typeof(goal_alignment_rules) = 'object'),
  feasibility_rules JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(feasibility_rules) = 'object'),
  evidence_freshness_rules JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(evidence_freshness_rules) = 'object'),
  fairness_guardrails JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(fairness_guardrails) = 'object'),
  change_summary TEXT NOT NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (policy_key, policy_version),
  CHECK (status NOT IN ('approved','active') OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)),
  CHECK (status <> 'active' OR activated_at IS NOT NULL)
);
CREATE UNIQUE INDEX career_recommendation_one_active_policy_idx
  ON career_recommendation_policies(policy_key) WHERE status = 'active';
CREATE INDEX career_recommendation_policy_status_idx
  ON career_recommendation_policies(status, updated_at DESC);

CREATE TABLE career_pathway_goal_eligibility (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pathway_id UUID NOT NULL REFERENCES career_pathways(id) ON DELETE CASCADE,
  goal_type TEXT NOT NULL CHECK (goal_type IN (
    'employment','entrepreneurship','freelancing','creator_digital_business',
    'investing_trading_education','research_innovation','public_service',
    'skilled_trade_services','social_impact','exploring'
  )),
  fit_mode TEXT NOT NULL CHECK (fit_mode IN ('primary','adjacent','exploratory')),
  rationale TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','rejected')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (pathway_id, goal_type),
  CHECK (status <> 'approved' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
);
CREATE INDEX career_pathway_goal_eligibility_lookup_idx
  ON career_pathway_goal_eligibility(goal_type, status, fit_mode);

ALTER TABLE learner_recommendation_runs
  ADD COLUMN primary_goal_snapshot TEXT
    CHECK (primary_goal_snapshot IS NULL OR primary_goal_snapshot IN (
      'employment','entrepreneurship','freelancing','creator_digital_business',
      'investing_trading_education','research_innovation','public_service',
      'skilled_trade_services','social_impact','exploring'
    )),
  ADD COLUMN policy_id UUID REFERENCES career_recommendation_policies(id) ON DELETE RESTRICT,
  ADD COLUMN policy_version INTEGER CHECK (policy_version IS NULL OR policy_version > 0),
  ADD COLUMN evidence_snapshot_at TIMESTAMPTZ,
  ADD CONSTRAINT learner_recommendation_policy_snapshot_chk
    CHECK ((policy_id IS NULL AND policy_version IS NULL) OR
           (policy_id IS NOT NULL AND policy_version IS NOT NULL));

ALTER TABLE learner_recommendation_items
  ADD COLUMN goal_alignment_score NUMERIC(5,2)
    CHECK (goal_alignment_score IS NULL OR goal_alignment_score BETWEEN 0 AND 100),
  ADD COLUMN feasibility_score NUMERIC(5,2)
    CHECK (feasibility_score IS NULL OR feasibility_score BETWEEN 0 AND 100),
  ADD COLUMN evidence_quality_score NUMERIC(5,2)
    CHECK (evidence_quality_score IS NULL OR evidence_quality_score BETWEEN 0 AND 100),
  ADD COLUMN freshness_score NUMERIC(5,2)
    CHECK (freshness_score IS NULL OR freshness_score BETWEEN 0 AND 100),
  ADD COLUMN risk_fit_score NUMERIC(5,2)
    CHECK (risk_fit_score IS NULL OR risk_fit_score BETWEEN 0 AND 100),
  ADD COLUMN prerequisite_gaps JSONB NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(prerequisite_gaps) = 'array'),
  ADD COLUMN evidence_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(evidence_snapshot) = 'object');

CREATE TRIGGER career_recommendation_policies_set_updated_at
  BEFORE UPDATE ON career_recommendation_policies FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMENT ON TABLE career_recommendation_policies IS
  'Versioned, review-gated recommendation rules. Draft policies do not influence learner rankings.';
COMMENT ON TABLE career_pathway_goal_eligibility IS
  'Explicit reviewed pathway-to-goal fit. Entrepreneurship-first learners are not silently rerouted to employment.';
COMMENT ON COLUMN learner_recommendation_items.goal_alignment_score IS
  'Explicit match to the learner goal; never infer it from salary or popularity alone.';
COMMENT ON COLUMN learner_recommendation_items.evidence_snapshot IS
  'Immutable provenance and freshness snapshot supporting this recommendation at generation time.';
