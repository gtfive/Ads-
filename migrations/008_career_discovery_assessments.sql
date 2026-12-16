-- Private, resumable Career Discovery assessments. No answers are shared across users.
CREATE TABLE career_assessments (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted')),
  total_questions SMALLINT NOT NULL DEFAULT 120 CHECK (total_questions = 120),
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((status='submitted' AND submitted_at IS NOT NULL) OR (status='draft' AND submitted_at IS NULL))
);
CREATE UNIQUE INDEX career_assessments_one_draft_per_user_idx ON career_assessments(user_id) WHERE status='draft';
CREATE INDEX career_assessments_user_history_idx ON career_assessments(user_id,created_at DESC);

CREATE TABLE career_assessment_answers (
  assessment_id UUID NOT NULL REFERENCES career_assessments(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL CHECK (question_id ~ '^Q(00[1-9]|0[1-9][0-9]|1[01][0-9]|120)),
  answer JSONB,
  is_skipped BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (assessment_id,question_id),
  CHECK ((is_skipped AND answer IS NULL) OR (NOT is_skipped AND answer IS NOT NULL))
);
CREATE INDEX career_assessment_answers_assessment_idx ON career_assessment_answers(assessment_id,updated_at DESC);
CREATE TRIGGER career_assessments_set_updated_at BEFORE UPDATE ON career_assessments FOR EACH ROW EXECUTE FUNCTION set_updated_at();
),
  answer JSONB,
  is_skipped BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (assessment_id,question_id),
  CHECK ((is_skipped AND answer IS NULL) OR (NOT is_skipped AND answer IS NOT NULL))
);
CREATE INDEX career_assessment_answers_assessment_idx ON career_assessment_answers(assessment_id,updated_at DESC);
CREATE TRIGGER career_assessments_set_updated_at BEFORE UPDATE ON career_assessments FOR EACH ROW EXECUTE FUNCTION set_updated_at();
