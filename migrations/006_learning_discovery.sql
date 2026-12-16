-- Mission Sky Learning Discovery domain. Uses the shared users/auth_sessions identity from migrations 001-005.
CREATE TABLE platform_admins (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  granted_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE learning_tracks (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 160),
  summary TEXT NOT NULL CHECK (char_length(summary) BETWEEN 10 AND 320),
  description TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('beginner','intermediate','founder')),
  category TEXT NOT NULL CHECK (char_length(category) BETWEEN 2 AND 80),
  estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR published_at IS NOT NULL)
);
CREATE INDEX learning_tracks_catalogue_idx ON learning_tracks(category, level, published_at DESC) WHERE status='published';

CREATE TABLE learning_modules (
  id UUID PRIMARY KEY,
  track_id UUID NOT NULL REFERENCES learning_tracks(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 160),
  summary TEXT,
  position INTEGER NOT NULL CHECK (position > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(track_id, position),
  UNIQUE(id, track_id)
);

CREATE TABLE learning_lessons (
  id UUID PRIMARY KEY,
  track_id UUID NOT NULL,
  module_id UUID NOT NULL,
  slug TEXT NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 180),
  summary TEXT,
  content_blocks JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(content_blocks)='array'),
  estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  position INTEGER NOT NULL CHECK (position > 0),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY(module_id,track_id) REFERENCES learning_modules(id,track_id) ON DELETE CASCADE,
  UNIQUE(module_id,position),
  UNIQUE(module_id,slug),
  UNIQUE(id,track_id),
  CHECK(status <> 'published' OR published_at IS NOT NULL)
);
CREATE INDEX learning_lessons_catalogue_idx ON learning_lessons(track_id,module_id,position) WHERE status='published';

CREATE TABLE learning_lesson_resources (
  id UUID PRIMARY KEY,
  lesson_id UUID NOT NULL REFERENCES learning_lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 2 AND 180),
  url TEXT NOT NULL CHECK (url ~ '^https://'),
  resource_type TEXT NOT NULL CHECK (resource_type IN ('article','video','documentation','exercise','tool','other')),
  attribution TEXT,
  license_note TEXT,
  position INTEGER NOT NULL CHECK(position > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(lesson_id,position)
);

CREATE TABLE learning_enrollments (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  track_id UUID NOT NULL REFERENCES learning_tracks(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','paused','completed')),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id,track_id),
  UNIQUE(id,track_id),
  CHECK((status='completed' AND completed_at IS NOT NULL) OR (status<>'completed' AND completed_at IS NULL))
);
CREATE INDEX learning_enrollments_user_idx ON learning_enrollments(user_id,enrolled_at DESC);

CREATE TABLE learning_lesson_progress (
  id UUID PRIMARY KEY,
  enrollment_id UUID NOT NULL,
  lesson_id UUID NOT NULL,
  track_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress','completed')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  FOREIGN KEY(enrollment_id,track_id) REFERENCES learning_enrollments(id,track_id) ON DELETE CASCADE,
  FOREIGN KEY(lesson_id,track_id) REFERENCES learning_lessons(id,track_id) ON DELETE CASCADE,
  UNIQUE(enrollment_id,lesson_id),
  CHECK((status='completed' AND completed_at IS NOT NULL) OR (status='in_progress' AND completed_at IS NULL))
);
CREATE INDEX learning_progress_enrollment_idx ON learning_lesson_progress(enrollment_id,updated_at DESC);

CREATE TRIGGER learning_tracks_set_updated_at BEFORE UPDATE ON learning_tracks FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER learning_modules_set_updated_at BEFORE UPDATE ON learning_modules FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER learning_lessons_set_updated_at BEFORE UPDATE ON learning_lessons FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER learning_enrollments_set_updated_at BEFORE UPDATE ON learning_enrollments FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER learning_progress_set_updated_at BEFORE UPDATE ON learning_lesson_progress FOR EACH ROW EXECUTE FUNCTION set_updated_at();
