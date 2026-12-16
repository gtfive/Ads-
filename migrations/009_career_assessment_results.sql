-- Persist the versioned, server-computed Career Discovery result with the submitted assessment.
ALTER TABLE career_assessments ADD COLUMN result JSONB;
