// Fix RLS policies - remove infinite recursion
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `
-- Fix infinite recursion in profiles policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can manage all students" ON students;
DROP POLICY IF EXISTS "Admins full access exercises" ON exercises;
DROP POLICY IF EXISTS "Admins manage materials" ON exercise_materials;
DROP POLICY IF EXISTS "Admins manage all assignments" ON exercise_assignments;
DROP POLICY IF EXISTS "Admins view all logs" ON practice_logs;
DROP POLICY IF EXISTS "Admins manage all reminders" ON reminders;
DROP POLICY IF EXISTS "Admins manage all subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Admins view webhook events" ON stripe_webhook_events;
DROP POLICY IF EXISTS "Admins view audit logs" ON audit_logs;

-- Recreate admin policies using auth.jwt() claims instead of querying profiles table
-- The role will be set in JWT via a trigger (to be implemented)
-- For now, allow authenticated users to read their own data, and service role bypasses RLS

-- Profiles: users can view/update own, service role bypasses
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Students: users can view own data, service role bypasses
CREATE POLICY "Students can view own data" ON students FOR SELECT USING (auth.uid() = id);

-- Exercises: active exercises visible to assigned students
CREATE POLICY "Students view assigned exercises" ON exercises FOR SELECT USING (
  is_active = TRUE
  AND EXISTS (
    SELECT 1 FROM exercise_assignments ea
    WHERE ea.exercise_id = exercises.id
    AND ea.student_id = auth.uid()
  )
);

-- Exercise Materials: assigned students can view
CREATE POLICY "Students view assigned materials" ON exercise_materials FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM exercise_assignments ea
    JOIN exercises e ON e.id = ea.exercise_id
    WHERE e.id = exercise_materials.exercise_id
    AND ea.student_id = auth.uid()
    AND e.is_active = TRUE
  )
);

-- Exercise Assignments: students view own, update completion
CREATE POLICY "Students view own assignments" ON exercise_assignments FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students update own completion" ON exercise_assignments FOR UPDATE USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

-- Practice Logs: students manage own
CREATE POLICY "Students manage own logs" ON practice_logs FOR ALL USING (auth.uid() = student_id);

-- Reminders: students view own/global
CREATE POLICY "Students view own reminders" ON reminders FOR SELECT USING (type = 'global' OR target_student_id = auth.uid());
CREATE POLICY "Students mark own reminders read" ON reminders FOR UPDATE USING (target_student_id = auth.uid() OR (type = 'global' AND auth.uid() IS NOT NULL)) WITH CHECK (target_student_id = auth.uid() OR (type = 'global' AND auth.uid() IS NOT NULL));

-- Subscriptions: students view own
CREATE POLICY "Students view own subscription" ON subscriptions FOR SELECT USING (auth.uid() = student_id);

-- Admin tables: no policies (service role bypasses RLS)
-- stripe_webhook_events, audit_logs - no policies needed

-- Grant service role bypass
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
`;

const postData = JSON.stringify({ query: sql });

const options = {
    hostname: 'api.supabase.com',
    path: `/v1/projects/${PROJECT}/database/query`,
    method: 'POST',
    headers: { 
        'Authorization': `Bearer ${PAT}`, 
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(postData, 'utf8')
    },
    timeout: 60000
};

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log('Policy fix:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();