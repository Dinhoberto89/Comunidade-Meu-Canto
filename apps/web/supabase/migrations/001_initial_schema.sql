-- ============================================================
-- COMUNIDADE MEU CANTO - DATABASE SCHEMA
-- PostgreSQL (Supabase) com Row Level Security
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('student', 'admin');
CREATE TYPE student_status AS ENUM ('pending', 'active', 'suspended', 'cancelled');
CREATE TYPE exercise_level AS ENUM ('Iniciante', 'Intermediário', 'Avançado');
CREATE TYPE exercise_category AS ENUM ('Respiração', 'Vocalizes', 'Afinação', 'Ressonância', 'Apoio', 'Interpretação', 'Aquecimento');
CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'incomplete', 'trialing');
CREATE TYPE reminder_type AS ENUM ('global', 'individual');
CREATE TYPE reminder_priority AS ENUM ('low', 'normal', 'high');

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'student',
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  birth_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_profiles_role ON profiles(role);

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update all profiles" ON profiles
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- STUDENTS (additional info for students)
-- ============================================================

CREATE TABLE students (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status student_status NOT NULL DEFAULT 'pending',
  teacher_notes TEXT,
  goals TEXT[],
  preferred_schedule JSONB, -- { days: ['mon','wed'], time: '19:00' }
  last_login_at TIMESTAMPTZ,
  login_count INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_students_status ON students(status);
CREATE INDEX idx_students_profile ON students(profile_id);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own data" ON students
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can manage all students" ON students
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- EXERCISES
-- ============================================================

CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category exercise_category NOT NULL,
  level exercise_level NOT NULL DEFAULT 'Iniciante',
  description TEXT NOT NULL,
  reps INT NOT NULL DEFAULT 8 CHECK (reps > 0),
  duration_minutes INT NOT NULL DEFAULT 10 CHECK (duration_minutes > 0),
  video_url TEXT,
  video_provider TEXT CHECK (video_provider IN ('cloudflare_stream', 'youtube', 'vimeo', 'supabase')),
  video_thumbnail_url TEXT,
  audio_url TEXT,
  audio_duration_seconds INT,
  tags TEXT[],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

CREATE INDEX idx_exercises_category ON exercises(category);
CREATE INDEX idx_exercises_level ON exercises(level);
CREATE INDEX idx_exercises_active ON exercises(is_active);
CREATE INDEX idx_exercises_created_by ON exercises(created_by);

ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;

-- Admins can manage all exercises
CREATE POLICY "Admins full access exercises" ON exercises
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Students can view exercises assigned to them
CREATE POLICY "Students view assigned exercises" ON exercises
  FOR SELECT USING (
    is_active = TRUE
    AND EXISTS (
      SELECT 1 FROM exercise_assignments ea
      WHERE ea.exercise_id = exercises.id
      AND ea.student_id = auth.uid()
    )
  );

-- ============================================================
-- EXERCISE PDFs / MATERIALS
-- ============================================================

CREATE TABLE exercise_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_exercise_materials_exercise ON exercise_materials(exercise_id);

ALTER TABLE exercise_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage materials" ON exercise_materials
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Students view assigned materials" ON exercise_materials
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM exercise_assignments ea
      JOIN exercises e ON e.id = ea.exercise_id
      WHERE e.id = exercise_materials.exercise_id
      AND ea.student_id = auth.uid()
      AND e.is_active = TRUE
    )
  );

-- ============================================================
-- EXERCISE ASSIGNMENTS (many-to-many student <-> exercise)
-- ============================================================

CREATE TABLE exercise_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  assigned_by UUID NOT NULL REFERENCES auth.users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  due_date TIMESTAMPTZ,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  completion_notes TEXT,
  UNIQUE(student_id, exercise_id)
);

CREATE INDEX idx_assignments_student ON exercise_assignments(student_id);
CREATE INDEX idx_assignments_exercise ON exercise_assignments(exercise_id);
CREATE INDEX idx_assignments_due ON exercise_assignments(due_date);

ALTER TABLE exercise_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own assignments" ON exercise_assignments
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students update own completion" ON exercise_assignments
  FOR UPDATE USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Admins manage all assignments" ON exercise_assignments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- STUDENT PROGRESS / PRACTICE LOGS
-- ============================================================

CREATE TABLE practice_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  assignment_id UUID REFERENCES exercise_assignments(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INT,
  reps_completed INT,
  video_watched_seconds INT,
  audio_played_seconds INT,
  notes TEXT,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_practice_logs_student ON practice_logs(student_id);
CREATE INDEX idx_practice_logs_exercise ON practice_logs(exercise_id);
CREATE INDEX idx_practice_logs_date ON practice_logs(started_at);

ALTER TABLE practice_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students manage own logs" ON practice_logs
  FOR ALL USING (auth.uid() = student_id);

CREATE POLICY "Admins view all logs" ON practice_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- REMINDERS / NOTIFICATIONS
-- ============================================================

CREATE TABLE reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type reminder_type NOT NULL DEFAULT 'global',
  priority reminder_priority NOT NULL DEFAULT 'normal',
  target_student_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- NULL for global
  created_by UUID NOT NULL REFERENCES auth.users(id),
  scheduled_for TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  metadata JSONB, -- { action_url: '/dashboard/exercises/123', action_label: 'Ver exercício' }
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reminders_student ON reminders(target_student_id);
CREATE INDEX idx_reminders_scheduled ON reminders(scheduled_for);
CREATE INDEX idx_reminders_type ON reminders(type);

ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own reminders" ON reminders
  FOR SELECT USING (
    type = 'global'
    OR target_student_id = auth.uid()
  );

CREATE POLICY "Students mark own reminders read" ON reminders
  FOR UPDATE USING (
    target_student_id = auth.uid()
    OR (type = 'global' AND auth.uid() IS NOT NULL)
  )
  WITH CHECK (
    target_student_id = auth.uid()
    OR (type = 'global' AND auth.uid() IS NOT NULL)
  );

CREATE POLICY "Admins manage all reminders" ON reminders
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- SUBSCRIPTIONS (Stripe)
-- ============================================================

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id TEXT NOT NULL,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,
  status subscription_status NOT NULL DEFAULT 'incomplete',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  canceled_at TIMESTAMPTZ,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_subscriptions_student ON subscriptions(student_id);
CREATE INDEX idx_subscriptions_stripe_sub ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_stripe_cus ON subscriptions(stripe_customer_id);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students view own subscription" ON subscriptions
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Admins manage all subscriptions" ON subscriptions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- STRIPE WEBHOOK EVENTS (audit log)
-- ============================================================

CREATE TABLE stripe_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed BOOLEAN DEFAULT FALSE,
  processed_at TIMESTAMPTZ,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stripe_events_processed ON stripe_webhook_events(processed);
CREATE INDEX idx_stripe_events_type ON stripe_webhook_events(event_type);

ALTER TABLE stripe_webhook_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view webhook events" ON stripe_webhook_events
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- AUDIT LOG (admin actions)
-- ============================================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view audit logs" ON audit_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

-- Check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT role = 'admin' FROM profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- Get student's assigned exercises with details
CREATE OR REPLACE FUNCTION get_student_exercises(p_student_id UUID)
RETURNS TABLE (
  exercise_id UUID,
  title TEXT,
  category exercise_category,
  level exercise_level,
  description TEXT,
  reps INT,
  duration_minutes INT,
  video_url TEXT,
  video_provider TEXT,
  audio_url TEXT,
  assigned_at TIMESTAMPTZ,
  due_date TIMESTAMPTZ,
  is_completed BOOLEAN,
  materials JSONB
) AS $$
  SELECT
    e.id,
    e.title,
    e.category,
    e.level,
    e.description,
    e.reps,
    e.duration_minutes,
    e.video_url,
    e.video_provider,
    e.audio_url,
    ea.assigned_at,
    ea.due_date,
    ea.is_completed,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', em.id,
          'name', em.name,
          'url', em.file_url,
          'size', em.file_size_bytes,
          'type', em.mime_type
        ) ORDER BY em.sort_order
      ) FILTER (WHERE em.id IS NOT NULL),
      '[]'
    ) AS materials
  FROM exercise_assignments ea
  JOIN exercises e ON e.id = ea.exercise_id
  LEFT JOIN exercise_materials em ON em.exercise_id = e.id
  WHERE ea.student_id = p_student_id
    AND e.is_active = TRUE
  GROUP BY e.id, ea.id
  ORDER BY ea.assigned_at DESC;
$$ LANGUAGE sql SECURITY DEFINER;

-- Get student progress summary
CREATE OR REPLACE FUNCTION get_student_progress(p_student_id UUID)
RETURNS TABLE (
  total_exercises INT,
  completed_exercises INT,
  total_practice_minutes INT,
  current_streak_days INT,
  last_practice_at TIMESTAMPTZ
) AS $$
  SELECT
    COUNT(DISTINCT ea.exercise_id) AS total_exercises,
    COUNT(DISTINCT CASE WHEN ea.is_completed THEN ea.exercise_id END) AS completed_exercises,
    COALESCE(SUM(pl.duration_seconds) / 60, 0) AS total_practice_minutes,
    0 AS current_streak_days, -- TODO: implement streak calculation
    MAX(pl.started_at) AS last_practice_at
  FROM exercise_assignments ea
  LEFT JOIN practice_logs pl ON pl.student_id = ea.student_id AND pl.exercise_id = ea.exercise_id
  WHERE ea.student_id = p_student_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================================
-- STORAGE BUCKETS (run in Supabase Dashboard > Storage)
-- ============================================================
/*
Buckets to create:
1. exercise-videos (private, for direct uploads)
2. exercise-audios (private)
3. exercise-materials (public, for PDFs)
4. avatars (public)
5. exercise-thumbnails (public)

RLS Policies for Storage:
- Authenticated users can read public buckets
- Students can read assigned exercise files via signed URLs
- Admins can upload/manage all
*/