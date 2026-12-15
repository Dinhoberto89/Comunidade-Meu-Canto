// Verify assignments per student
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `SELECT u.email, e.title, ea.due_date, ea.is_completed
FROM exercise_assignments ea
JOIN exercises e ON e.id = ea.exercise_id
JOIN auth.users u ON u.id = ea.student_id
ORDER BY u.email, ea.assigned_at;`;

const postData = JSON.stringify({ query: sql });

const options = {
    hostname: 'api.supabase.com',
    path: `/v1/projects/${PROJECT}/database/query`,
    method: 'POST',
    headers: { 'Authorization': `Bearer ${PAT}`, 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(postData, 'utf8') },
    timeout: 30000
};

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log('Assignments:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();