-- Milestone 49: versioned question bank and transparent adaptive assessment sequencing.
-- Existing fixed assessment questions/answers remain intact during migration to the new bank.
CREATE TABLE career_assessment_question_bank (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_key TEXT NOT NULL,
  question_version INTEGER NOT NULL CHECK (question_version > 0),
  locale TEXT NOT NULL DEFAULT 'en',
  section_key TEXT NOT NULL,
  dimension_key TEXT NOT NULL,
  eligible_goal_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  question_type TEXT NOT NULL CHECK (question_type IN ('single_choice','multi_choice','scale','short_text')),
  prompt TEXT NOT NULL,
  help_text TEXT,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_required BOOLEAN NOT NULL DEFAULT false,
  allow_skip BOOLEAN NOT NULL DEFAULT true,
  sensitivity_class TEXT NOT NULL DEFAULT 'non_sensitive' CHECK (sensitivity_class IN ('non_sensitive','optional_context')),
  display_order INTEGER NOT NULL DEFAULT 100 CHECK (display_order >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  effective_from TIMESTAMPTZ NOT NULL DEFAULT now(),
  effective_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (question_key, question_version, locale),
  CHECK (effective_until IS NULL OR effective_until > effective_from),
  CHECK (question_type <> 'single_choice' OR jsonb_typeof(options) = 'array')
);
CREATE INDEX career_assessment_question_bank_active_idx
  ON career_assessment_question_bank(locale, section_key, display_order)
  WHERE is_active = true;

CREATE TABLE career_assessment_question_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key TEXT NOT NULL UNIQUE,
  rule_version INTEGER NOT NULL DEFAULT 1 CHECK (rule_version > 0),
  trigger_question_key TEXT NOT NULL,
  trigger_answer_match JSONB NOT NULL,
  target_question_key TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 100 CHECK (priority >= 0),
  rationale TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (trigger_question_key <> target_question_key)
);
CREATE INDEX career_assessment_question_rules_trigger_idx
  ON career_assessment_question_rules(trigger_question_key, priority)
  WHERE is_active = true;

CREATE TABLE career_assessment_question_assignments (
  assessment_id UUID NOT NULL REFERENCES career_assessments(id) ON DELETE CASCADE,
  question_key TEXT NOT NULL,
  question_version INTEGER NOT NULL CHECK (question_version > 0),
  locale TEXT NOT NULL DEFAULT 'en',
  sequence_number INTEGER NOT NULL CHECK (sequence_number > 0),
  selection_reason TEXT NOT NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (assessment_id, question_key),
  UNIQUE (assessment_id, sequence_number)
);
CREATE INDEX career_assessment_question_assignments_order_idx
  ON career_assessment_question_assignments(assessment_id, sequence_number);

CREATE TRIGGER career_assessment_question_bank_set_updated_at
  BEFORE UPDATE ON career_assessment_question_bank FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER career_assessment_question_rules_set_updated_at
  BEFORE UPDATE ON career_assessment_question_rules FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMENT ON TABLE career_assessment_question_bank IS
  'Versioned localized question catalogue; collect only information that materially improves pathway matching.';
COMMENT ON TABLE career_assessment_question_rules IS
  'Auditable adaptive follow-up rules. Rules must not infer sensitive traits or silently steer learners away from their stated goal.';
COMMENT ON TABLE career_assessment_question_assignments IS
  'Per-assessment immutable question sequence snapshot so later bank edits do not rewrite an in-progress assessment.';
