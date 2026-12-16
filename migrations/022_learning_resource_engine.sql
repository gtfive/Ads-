-- Mission Sky Resource Engine foundation.
-- Catalogue supports two learner-facing types only: free_resource and enrollable_course.
-- External progress is recorded only when a provider integration is authorized and verifiable.

CREATE TABLE learning_resource_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  website_url TEXT NOT NULL,
  integration_mode TEXT NOT NULL DEFAULT 'link_only'
    CHECK (integration_mode IN ('link_only','official_api','lti','oauth_sso','embed')),
  integration_status TEXT NOT NULL DEFAULT 'not_configured'
    CHECK (integration_status IN ('not_configured','pending_permission','approved','active','suspended')),
  permission_evidence_url TEXT,
  terms_reviewed_at TIMESTAMPTZ,
  last_health_check_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE learning_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_key TEXT NOT NULL UNIQUE,
  provider_id UUID NOT NULL REFERENCES learning_resource_providers(id) ON DELETE RESTRICT,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('free_resource','enrollable_course')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  canonical_url TEXT NOT NULL,
  language_codes TEXT[] NOT NULL DEFAULT ARRAY['en'],
  topic_tags TEXT[] NOT NULL DEFAULT '{}',
  goal_types TEXT[] NOT NULL DEFAULT '{}',
  skill_tags TEXT[] NOT NULL DEFAULT '{}',
  difficulty TEXT NOT NULL DEFAULT 'beginner'
    CHECK (difficulty IN ('beginner','intermediate','advanced','mixed','unspecified')),
  cost_model TEXT NOT NULL DEFAULT 'free'
    CHECK (cost_model IN ('free','freemium','paid','scholarship','unknown')),
  certificate_available BOOLEAN,
  delivery_mode TEXT NOT NULL DEFAULT 'external'
    CHECK (delivery_mode IN ('external','embedded','native','live')),
  content_permission_status TEXT NOT NULL DEFAULT 'link_only'
    CHECK (content_permission_status IN ('link_only','licensed','permission_pending','restricted')),
  freshness_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (freshness_status IN ('unverified','verified','stale','broken','retired')),
  last_verified_at TIMESTAMPTZ,
  verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  review_due_at TIMESTAMPTZ,
  source_record_url TEXT,
  source_license TEXT,
  quality_score NUMERIC(4,3) CHECK (quality_score BETWEEN 0 AND 1),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (canonical_url ~ '^https://'),
  CHECK (cardinality(language_codes) > 0)
);
CREATE INDEX learning_resources_discovery_idx
  ON learning_resources(resource_type, is_published, freshness_status, updated_at DESC);
CREATE INDEX learning_resources_goals_idx ON learning_resources USING GIN(goal_types);
CREATE INDEX learning_resources_topics_idx ON learning_resources USING GIN(topic_tags);

CREATE TABLE learning_resource_provider_capabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES learning_resource_providers(id) ON DELETE CASCADE,
  capability_key TEXT NOT NULL CHECK (capability_key IN (
    'enrollment','progress_read','lesson_launch','lesson_embed','notes_sync',
    'live_class_access','single_sign_on','completion_webhook'
  )),
  status TEXT NOT NULL DEFAULT 'unavailable'
    CHECK (status IN ('unavailable','requested','approved','implemented','verified')),
  evidence_url TEXT,
  last_verified_at TIMESTAMPTZ,
  UNIQUE(provider_id, capability_key)
);

CREATE TABLE learner_resource_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES learning_resources(id) ON DELETE RESTRICT,
  provider_enrollment_ref TEXT,
  enrollment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (enrollment_status IN ('pending','active','completed','paused','cancelled','failed')),
  enrolled_at TIMESTAMPTZ,
  last_synced_at TIMESTAMPTZ,
  sync_status TEXT NOT NULL DEFAULT 'not_connected'
    CHECK (sync_status IN ('not_connected','pending','connected','stale','error')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, resource_id)
);
CREATE INDEX learner_resource_enrollments_user_idx
  ON learner_resource_enrollments(user_id, updated_at DESC);

CREATE TABLE learner_resource_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id UUID NOT NULL REFERENCES learner_resource_enrollments(id) ON DELETE CASCADE,
  provider_lesson_ref TEXT,
  lesson_title TEXT NOT NULL,
  lesson_status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (lesson_status IN ('not_started','in_progress','completed','skipped')),
  progress_percent NUMERIC(5,2) NOT NULL DEFAULT 0
    CHECK (progress_percent BETWEEN 0 AND 100),
  time_spent_seconds INTEGER NOT NULL DEFAULT 0 CHECK (time_spent_seconds >= 0),
  source_event_ref TEXT,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(enrollment_id, provider_lesson_ref)
);

CREATE TABLE learner_resource_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES learner_resource_enrollments(id) ON DELETE SET NULL,
  resource_id UUID NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
  lesson_ref TEXT,
  note_title TEXT,
  note_body TEXT NOT NULL,
  note_source TEXT NOT NULL DEFAULT 'learner'
    CHECK (note_source IN ('learner','platform_generated','ai_assisted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX learner_resource_notes_owner_idx ON learner_resource_notes(user_id, updated_at DESC);

CREATE TABLE learning_resource_live_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID NOT NULL REFERENCES learning_resources(id) ON DELETE CASCADE,
  provider_session_ref TEXT,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  launch_url TEXT NOT NULL,
  access_mode TEXT NOT NULL DEFAULT 'external'
    CHECK (access_mode IN ('external','embedded','native')),
  availability_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (availability_status IN ('unverified','scheduled','live','ended','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (launch_url ~ '^https://')
);

CREATE TABLE learner_ad_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  personalized_ads_allowed BOOLEAN NOT NULL DEFAULT false,
  contextual_ads_allowed BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE learning_ad_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  resource_id UUID REFERENCES learning_resources(id) ON DELETE SET NULL,
  placement TEXT NOT NULL CHECK (placement IN ('before_learning','after_lesson','after_session')),
  ad_provider TEXT NOT NULL,
  impression_ref TEXT,
  shown_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (placement <> 'during_lesson')
);
CREATE INDEX learning_ad_events_aggregate_idx ON learning_ad_events(shown_at, placement);

-- Admin import and curation batches are auditable; records remain unpublished until reviewed.
CREATE TABLE learning_resource_import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  imported_by UUID REFERENCES users(id) ON DELETE SET NULL,
  source_label TEXT NOT NULL,
  submitted_count INTEGER NOT NULL DEFAULT 0 CHECK (submitted_count >= 0),
  accepted_count INTEGER NOT NULL DEFAULT 0 CHECK (accepted_count >= 0),
  rejected_count INTEGER NOT NULL DEFAULT 0 CHECK (rejected_count >= 0),
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review','validated','partially_accepted','rejected','completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
