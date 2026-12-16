-- Resource Engine R2: auditable human review before a resource can be published.
ALTER TABLE learning_resources
  ADD COLUMN review_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (review_status IN ('pending_review','approved','rejected')),
  ADD COLUMN reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN reviewed_at TIMESTAMPTZ,
  ADD COLUMN review_note TEXT;

ALTER TABLE learning_resources
  ADD CONSTRAINT learning_resources_published_requires_review_chk
  CHECK (
    is_published = false OR
    (review_status = 'approved' AND freshness_status = 'verified'
      AND last_verified_at IS NOT NULL AND verified_by IS NOT NULL
      AND source_record_url IS NOT NULL)
  );

CREATE INDEX learning_resources_review_queue_idx
  ON learning_resources(review_status, created_at DESC)
  WHERE is_published = false;

-- Enforce URL de-duplication even when two admins import concurrently.
CREATE UNIQUE INDEX learning_resources_canonical_url_unique
  ON learning_resources (lower(canonical_url));
