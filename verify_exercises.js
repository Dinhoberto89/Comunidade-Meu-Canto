// Verify exercises and assignments
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `SELECT e.title, e.category, e.level, e.is_active,
       COUNT(ea.id) as assignments_count
FROM exercises e
LEFT JOIN exercise_assignments ea ON ea.exercise_id = e.id
GROUP BY e.id, e.title, e.category, e.level, e.is_active
ORDER BY e.sort_order;`;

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
    res.on('end', () => console.log('Exercises:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();