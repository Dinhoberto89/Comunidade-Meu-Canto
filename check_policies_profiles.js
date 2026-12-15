// Check current RLS policies on profiles
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';

const sql = `SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check FROM pg_policies WHERE tablename = 'profiles';`;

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
    res.on('end', () => console.log('Policies:', data));
});
req.on('error', e => console.error(e));
req.write(postData);
req.end();