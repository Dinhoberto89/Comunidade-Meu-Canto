// Verify seeded data
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `SELECT u.email, p.role, p.full_name, s.status as student_status 
FROM auth.users u 
JOIN profiles p ON p.id = u.id 
LEFT JOIN students s ON s.id = u.id 
ORDER BY p.role DESC, u.email;`;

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
    timeout: 30000
};

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log('Users:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();