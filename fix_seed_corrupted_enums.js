// Fix seed: use exact corrupted enum values from database
const fs = require('fs');

let seedSql = fs.readFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_final.sql', 'utf8');

// Use the EXACT corrupted enum values from the database
const enumFixes = {
    "Respiração": "Respira��o",
    "Afinação": "Afina��o",
    "Ressonância": "Resson�ncia",
    "Interpretação": "Interpreta��o",
    // exercise_level enums
    "Intermediário": "Intermedi�rio",
    "Avançado": "Avan�ado",
};

for (const [from, to] of Object.entries(enumFixes)) {
    seedSql = seedSql.split(from).join(to);
}

fs.writeFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_corrected.sql', seedSql, 'utf8');
console.log('Corrected seed written:', seedSql.length, 'chars');

if (seedSql.includes("Respira��o")) console.log('✓ Corrupted enum values applied');