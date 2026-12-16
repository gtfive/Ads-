-- Milestone 50: freshness and provenance controls for learning tracks and external resources.
-- No automated scraping or fetching is enabled by this schema. Verification must use an authorized method.

ALTER TABLE learning_tracks
  ADD COLUMN content_version INTEGER NOT NULL DEFAULT 1 CHECK (content_version > 0),
  ADD COLUMN freshness_status TEXT NOT NULL DEFAULT 'unreviewed'
    CHECK (freshness_status IN ('unreviewed','current','review_due','stale','withdrawn')),
  ADD COLUMN last_reviewed_at TIMESTAMPTZ,
  ADD COLUMN next_review_at TIMESTAMPTZ,
  ADD COLUMN freshness_note TEXT,
  ADD COLUMN freshness_reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD CONSTRAINT learning_tracks_review_window_chk
    CHECK (next_review_at IS NULL OR last_reviewed_at IS NULL OR next_review_at > last_reviewed_at),
  ADD CONSTRAINT learning_tracks_current_requires_review_chk
    CHECK (freshness_status <> 'current' OR last_reviewed_at IS NOT NULL);

ALTER TABLE learning_lesson_resources
  ADD COLUMN verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified','verified','review_due','stale','broken','restricted')),
  ADD COLUMN terms_review_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (terms_review_status IN ('pending','permitted','restricted','not_applicable')),
  ADD COLUMN source_published_at TIMESTAMPTZ,
  ADD COLUMN last_verified_at TIMESTAMPTZ,
  ADD COLUMN next_verification_at TIMESTAMPTZ,
  ADD COLUMN verification_note TEXT,
  ADD CONSTRAINT learning_resources_verification_window_chk
    CHECK (next_verification_at IS NULL OR last_verified_at IS NULL OR next_verification_at > last_verified_at),
  ADD CONSTRAINT learning_resources_verified_requires_terms_chk
    CHECK (verification_status <> 'verified' OR terms_review_status IN ('permitted','not_applicable')),
  ADD CONSTRAINT learning_resources_verified_requires_timestamp_chk
    CHECK (verification_status <> 'verified' OR last_verified_at IS NOT NULL);

CREATE TABLE learning_freshness_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID NOT NULL REFERENCES learning_tracks(id) ON DELETE CASCADE,
  resource_id UUID REFERENCES learning_lesson_resources(id) ON DELETE CASCADE,
  review_scope TEXT NOT NULL CHECK (review_scope IN ('track_content','resource_link')),
  outcome TEXT NOT NULL CHECK (outcome IN ('current','review_due','stale','broken','restricted','withdrawn')),
  check_method TEXT NOT NULL CHECK (check_method IN ('manual','provider_api','authorized_automated')),
  terms_review_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (terms_review_status IN ('pending','permitted','restricted','not_applicable')),
  evidence_url TEXT,
  checked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  next_review_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  notes TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((review_scope = 'resource_link' AND resource_id IS NOT NULL) OR
         (review_scope = 'track_content' AND resource_id IS NULL)),
  CHECK (next_review_at IS NULL OR next_review_at > checked_at),
  CHECK (outcome <> 'current' OR terms_review_status IN ('permitted','not_applicable'))
);

CREATE INDEX learning_tracks_freshness_idx
  ON learning_tracks(freshness_status, next_review_at, updated_at DESC);
CREATE INDEX learning_resources_freshness_idx
  ON learning_lesson_resources(verification_status, next_verification_at, lesson_id);
CREATE INDEX learning_freshness_reviews_track_idx
  ON learning_freshness_reviews(track_id, checked_at DESC);
CREATE INDEX learning_freshness_reviews_resource_idx
  ON learning_freshness_reviews(resource_id, checked_at DESC)
  WHERE resource_id IS NOT NULL;

COMMENT ON TABLE learning_freshness_reviews IS
  'Auditable review history for course content and external links. Automated checks require explicit source permission and an authorized method.';
COMMENT ON COLUMN learning_lesson_resources.terms_review_status IS
  'Permission to access/use/redistribute the resource is distinct from whether its URL currently works.';
