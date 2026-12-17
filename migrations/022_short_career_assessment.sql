-- Mission Agni: shorter Career Discovery assessment for new learners.
-- Existing assessment rows keep their stored total_questions and immutable question assignments.
ALTER TABLE career_assessments
  ALTER COLUMN total_questions SET DEFAULT 35;

COMMENT ON COLUMN career_assessments.total_questions IS
  'Snapshot size for this assessment. New assessments use 35 questions; legacy 120-question drafts retain their original size and completion policy.';
