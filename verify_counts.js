// Verify practice logs and reminders
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `SELECT 'practice_logs' as type, COUNT(*) as count FROM practice_logs
UNION ALL
SELECT 'reminders', COUNT(*) FROM reminders
UNION ALL
SELECT 'materials', COUNT(*) FROM exercise_materials;`;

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
    res.on('end', () => console.log('Counts:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();