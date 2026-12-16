-- Milestone 47 foundation: explicit, versioned acceptance before Career Discovery assessment.
-- This records an affirmative acknowledgement; it does not prove the user read or understood the text.
CREATE TABLE learner_assessment_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  terms_version TEXT NOT NULL,
  privacy_notice_version TEXT NOT NULL,
  acknowledgement_version TEXT NOT NULL DEFAULT 'assessment-consent-v1',
  accepted BOOLEAN NOT NULL CHECK (accepted = TRUE),
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  locale TEXT NOT NULL DEFAULT 'en',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, terms_version, privacy_notice_version, acknowledgement_version)
);
CREATE INDEX learner_assessment_consents_latest_idx
  ON learner_assessment_consents(user_id, accepted_at DESC);

COMMENT ON TABLE learner_assessment_consents IS
  'Versioned affirmative acceptance record required before assessment access; not proof of reading and not a waiver of platform obligations.';
