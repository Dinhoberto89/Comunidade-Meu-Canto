-- ============================================================
-- MIGRATION - POLICIES + FUNCTIONS + GRANTS
-- ============================================================

-- PROFILES policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admins can update all profiles" ON profiles FOR UPDATE USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- STUDENTS policies
CREATE POLICY "Students can view own data" ON students FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can manage all students" ON students FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- EXERCISES policies
CREATE POLICY "Admins full access exercises" ON exercises FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Students view assigned exercises" ON exercises FOR SELECT USING (is_active = TRUE AND EXISTS (SELECT 1 FROM exercise_assignments ea WHERE ea.exercise_id = exercises.id AND ea.student_id = auth.uid()));

-- EXERCISE ASSIGNMENTS policies
CREATE POLICY "Students view own assignments" ON exercise_assignments FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students update own completion" ON exercise_assignments FOR UPDATE USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Admins manage all assignments" ON exercise_assignments FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- EXERCISE MATERIALS policies
CREATE POLICY "Admins manage materials" ON exercise_materials FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Students view assigned materials" ON exercise_materials FOR SELECT USING (EXISTS (SELECT 1 FROM exercise_assignments ea JOIN exercises e ON e.id = ea.exercise_id WHERE e.id = exercise_materials.exercise_id AND ea.student_id = auth.uid() AND e.is_active = TRUE));

-- PRACTICE LOGS policies
CREATE POLICY "Students manage own logs" ON practice_logs FOR ALL USING (auth.uid() = student_id);
CREATE POLICY "Admins view all logs" ON practice_logs FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- REMINDERS policies
CREATE POLICY "Students view own reminders" ON reminders FOR SELECT USING (type = 'global' OR target_student_id = auth.uid());
CREATE POLICY "Students mark own reminders read" ON reminders FOR UPDATE USING (target_student_id = auth.uid() OR (type = 'global' AND auth.uid() IS NOT NULL)) WITH CHECK (target_student_id = auth.uid() OR (type = 'global' AND auth.uid() IS NOT NULL));
CREATE POLICY "Admins manage all reminders" ON reminders FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- SUBSCRIPTIONS policies
CREATE POLICY "Students view own subscription" ON subscriptions FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Admins manage all subscriptions" ON subscriptions FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- STRIPE WEBHOOK EVENTS policies
CREATE POLICY "Admins view webhook events" ON stripe_webhook_events FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- AUDIT LOGS policies
CREATE POLICY "Admins view audit logs" ON audit_logs FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- HELPER FUNCTIONS
CREATE OR REPLACE FUNCTION is_admin(user_id UUID) RETURNS BOOLEAN AS $$ SELECT role = 'admin' FROM profiles WHERE id = user_id; $$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_student_exercises(p_student_id UUID) RETURNS TABLE (exercise_id UUID, title TEXT, category exercise_category, level exercise_level, description TEXT, reps INT, duration_minutes INT, video_url TEXT, video_provider TEXT, audio_url TEXT, assigned_at TIMESTAMPTZ, due_date TIMESTAMPTZ, is_completed BOOLEAN, materials JSONB) AS $$ SELECT e.id, e.title, e.category, e.level, e.description, e.reps, e.duration_minutes, e.video_url, e.video_provider, e.audio_url, ea.assigned_at, ea.due_date, ea.is_completed, COALESCE(jsonb_agg(jsonb_build_object('id', em.id, 'name', em.name, 'url', em.file_url, 'size', em.file_size_bytes, 'type', em.mime_type) ORDER BY em.sort_order) FILTER (WHERE em.id IS NOT NULL), '[]') AS materials FROM exercise_assignments ea JOIN exercises e ON e.id = ea.exercise_id LEFT JOIN exercise_materials em ON em.exercise_id = e.id WHERE ea.student_id = p_student_id AND e.is_active = TRUE GROUP BY e.id, ea.id ORDER BY ea.assigned_at DESC; $$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_student_progress(p_student_id UUID) RETURNS TABLE (total_exercises INT, completed_exercises INT, total_practice_minutes INT, current_streak_days INT, last_practice_at TIMESTAMPTZ) AS $$ SELECT COUNT(DISTINCT ea.exercise_id), COUNT(DISTINCT CASE WHEN ea.is_completed THEN ea.exercise_id END), COALESCE(SUM(pl.duration_seconds) / 60, 0), 0, MAX(pl.started_at) FROM exercise_assignments ea LEFT JOIN practice_logs pl ON pl.student_id = ea.student_id AND pl.exercise_id = ea.exercise_id WHERE ea.student_id = p_student_id; $$ LANGUAGE sql SECURITY DEFINER;

-- GRANTS
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;