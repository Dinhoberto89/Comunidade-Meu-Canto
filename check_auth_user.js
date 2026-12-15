// Check user in Supabase Auth
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `SELECT id, email, encrypted_password IS NOT NULL as has_password, email_confirmed_at FROM auth.users WHERE email = 'marlid.berto@gmail.com';`;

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
    res.on('end', () => console.log('User check:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();