// Fix RLS policies - drop all first, then recreate
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `
-- Drop ALL existing policies to avoid conflicts
DO $$ 
DECLARE
    pol RECORD;
BEGIN
    FOR pol IN SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public' LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- Recreate minimal policies without recursion
-- Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Students
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can view own data" ON students FOR SELECT USING (auth.uid() = id);

-- Exercises
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students view assigned exercises" ON exercises FOR SELECT USING (
  is_active = TRUE
  AND EXISTS (
    SELECT 1 FROM exercise_assignments ea
    WHERE ea.exercise_id = exercises.id
    AND ea.student_id = auth.uid()
  )
);

-- Exercise Materials
ALTER TABLE exercise_materials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students view assigned materials" ON exercise_materials FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM exercise_assignments ea
    JOIN exercises e ON e.id = ea.exercise_id
    WHERE e.id = exercise_materials.exercise_id
    AND ea.student_id = auth.uid()
    AND e.is_active = TRUE
  )
);

-- Exercise Assignments
ALTER TABLE exercise_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students view own assignments" ON exercise_assignments FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Students update own completion" ON exercise_assignments FOR UPDATE USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

-- Practice Logs
ALTER TABLE practice_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students manage own logs" ON practice_logs FOR ALL USING (auth.uid() = student_id);

-- Reminders
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students view own reminders" ON reminders FOR SELECT USING (type = 'global' OR target_student_id = auth.uid());
CREATE POLICY "Students mark own reminders read" ON reminders FOR UPDATE USING (target_student_id = auth.uid() OR (type = 'global' AND auth.uid() IS NOT NULL)) WITH CHECK (target_student_id = auth.uid() OR (type = 'global' AND auth.uid() IS NOT NULL));

-- Subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students view own subscription" ON subscriptions FOR SELECT USING (auth.uid() = student_id);

-- Practice Logs indexes
CREATE INDEX IF NOT EXISTS idx_practice_logs_student ON practice_logs(student_id);
CREATE INDEX IF NOT EXISTS idx_practice_logs_exercise ON practice_logs(exercise_id);
CREATE INDEX IF NOT EXISTS idx_practice_logs_date ON practice_logs(started_at);

-- Reminders indexes
CREATE INDEX IF NOT EXISTS idx_reminders_student ON reminders(target_student_id);
CREATE INDEX IF NOT EXISTS idx_reminders_scheduled ON reminders(scheduled_for);
CREATE INDEX IF NOT EXISTS idx_reminders_type ON reminders(type);

-- Subscriptions indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_student ON subscriptions(student_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_sub ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_cus ON subscriptions(stripe_customer_id);

-- Grant service role full access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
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