// Send seed via Supabase Management API with proper JSON encoding
const fs = require('fs');
const https = require('https');

const PAT = 'sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda';
const PROJECT = 'lmirwydgbqbjeengxsoi';
const SQL_FILE = 'C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_final.sql';

const sql = fs.readFileSync(SQL_FILE, 'utf8');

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
    timeout: 180000
};

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Response:', data.substring(0, 500));
        if (res.statusCode === 200 || res.statusCode === 201) {
            console.log('✅ SEED EXECUTADO COM SUCESSO!');
        } else {
            console.log('❌ ERRO NO SEED');
        }
    });
});

req.on('error', (e) => console.error('Request error:', e));
req.on('timeout', () => { req.destroy(); console.error('Timeout'); });

req.write(postData);
req.end();