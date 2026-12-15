-- Mission Sky Learning Discovery: first production domain schema.
-- PostgreSQL 18+. Apply after migrations/001_initial.sql.
-- This migration creates storage only; no sample users, courses, or progress are fabricated.

CREATE TABLE learner_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT,
  email_verified_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'suspended', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (char_length(email) BETWEEN 3 AND 320),
  CHECK (char_length(password_hash) BETWEEN 20 AND 512),
  CHECK (display_name IS NULL OR char_length(display_name) BETWEEN 1 AND 80)
);

CREATE UNIQUE INDEX learner_users_email_lower_unique
  ON learner_users (lower(email));

CREATE TABLE learner_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES learner_users(id) ON DELETE CASCADE,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  CHECK (expires_at > created_at)
);

CREATE INDEX learner_sessions_user_expiry_idx
  ON learner_sessions (user_id, expires_at)
  WHERE revoked_at IS NULL;

CREATE TABLE learning_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('beginner', 'intermediate', 'founder')),
  category TEXT NOT NULL,
  estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CHECK (char_length(title) BETWEEN 3 AND 160),
  CHECK (char_length(summary) BETWEEN 10 AND 320),
  CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE INDEX learning_tracks_public_catalogue_idx
  ON learning_tracks (level, category, published_at DESC)
  WHERE status = 'published';

CREATE TABLE learning_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID NOT NULL REFERENCES learning_tracks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT,
  position INTEGER NOT NULL CHECK (position > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (track_id, position),
  UNIQUE (id, track_id),
  CHECK (char_length(title) BETWEEN 2 AND 160)
);

CREATE TABLE learning_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  track_id UUID NOT NULL,
  module_id UUID NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  content_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  position INTEGER NOT NULL CHECK (position > 0),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (module_id, track_id)
    REFERENCES learning_modules(id, track_id) ON DELETE CASCADE,
  UNIQUE (module_id, position),
  UNIQUE (id, track_id),
  UNIQUE (module_id, slug),
  CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  CHECK (jsonb_typeof(content_blocks) = 'array'),
  CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE INDEX learning_lessons_published_idx
  ON learning_lessons (track_id, module_id, position)
  WHERE status = 'published';

CREATE TABLE learning_lesson_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES learning_lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  resource_type TEXT NOT NULL
    CHECK (resource_type IN ('article', 'video', 'documentation', 'exercise', 'tool', 'other')),
  attribution TEXT,
  license_note TEXT,
  position INTEGER NOT NULL CHECK (position > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (lesson_id, position),
  CHECK (url ~ '^https://'),
  CHECK (char_length(title) BETWEEN 2 AND 180)
);

CREATE TABLE learning_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES learner_users(id) ON DELETE CASCADE,
  track_id UUID NOT NULL REFERENCES learning_tracks(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'paused', 'completed')),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, track_id),
  UNIQUE (id, track_id),
  CHECK (
    (status = 'completed' AND completed_at IS NOT NULL)
    OR (status <> 'completed' AND completed_at IS NULL)
  )
);

CREATE INDEX learning_enrollments_user_idx
  ON learning_enrollments (user_id, enrolled_at DESC);

CREATE TABLE learning_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id UUID NOT NULL,
  lesson_id UUID NOT NULL,
  track_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'completed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY (enrollment_id, track_id)
    REFERENCES learning_enrollments(id, track_id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id, track_id)
    REFERENCES learning_lessons(id, track_id) ON DELETE CASCADE,
  UNIQUE (enrollment_id, lesson_id),
  CHECK (
    (status = 'completed' AND completed_at IS NOT NULL)
    OR (status = 'in_progress' AND completed_at IS NULL)
  )
);

CREATE INDEX learning_progress_enrollment_idx
  ON learning_lesson_progress (enrollment_id, updated_at DESC);
