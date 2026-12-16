-- Follow-up hardening for Milestone 49: enforce exact question-version integrity.
-- Kept additive because Milestone 49's initial schema migration is already merged.
ALTER TABLE career_assessment_question_bank
  ADD CONSTRAINT career_assessment_question_choice_options_array_chk
  CHECK (question_type NOT IN ('single_choice','multi_choice') OR jsonb_typeof(options) = 'array');

ALTER TABLE career_assessment_question_rules
  ADD COLUMN trigger_question_version INTEGER NOT NULL DEFAULT 1 CHECK (trigger_question_version > 0),
  ADD COLUMN trigger_locale TEXT NOT NULL DEFAULT 'en',
  ADD COLUMN target_question_version INTEGER NOT NULL DEFAULT 1 CHECK (target_question_version > 0),
  ADD COLUMN target_locale TEXT NOT NULL DEFAULT 'en';

ALTER TABLE career_assessment_question_rules
  ADD CONSTRAINT career_assessment_question_rule_trigger_question_fk
    FOREIGN KEY (trigger_question_key, trigger_question_version, trigger_locale)
    REFERENCES career_assessment_question_bank(question_key, question_version, locale) ON DELETE RESTRICT,
  ADD CONSTRAINT career_assessment_question_rule_target_question_fk
    FOREIGN KEY (target_question_key, target_question_version, target_locale)
    REFERENCES career_assessment_question_bank(question_key, question_version, locale) ON DELETE RESTRICT,
  ADD CONSTRAINT career_assessment_question_rule_distinct_question_chk
    CHECK (trigger_question_key <> target_question_key OR
      trigger_question_version <> target_question_version OR trigger_locale <> target_locale);

ALTER TABLE career_assessment_question_assignments
  ADD CONSTRAINT career_assessment_question_assignment_exact_version_fk
    FOREIGN KEY (question_key, question_version, locale)
    REFERENCES career_assessment_question_bank(question_key, question_version, locale) ON DELETE RESTRICT;

CREATE INDEX career_assessment_question_rules_versioned_trigger_idx
  ON career_assessment_question_rules(trigger_question_key, trigger_question_version, trigger_locale, priority)
  WHERE is_active = true;

COMMENT ON CONSTRAINT career_assessment_question_assignment_exact_version_fk
  ON career_assessment_question_assignments IS
  'An assessment assignment must reference the exact localized question version selected for that learner.';
