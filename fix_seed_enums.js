// Fix seed: restore correct enum values (with accents) + keep arrays fixed
const fs = require('fs');

let seedSql = fs.readFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_fixed.sql', 'utf8');

// Restore correct enum values for exercise_category
const enumFixes = {
    "Respiracao": "Respiração",
    "Vocalizes": "Vocalizes",
    "Afinacao": "Afinação",
    "Ressonancia": "Ressonância",
    "Apoio": "Apoio",
    "Interpretacao": "Interpretação",
    "Aquecimento": "Aquecimento",
    "Iniciante": "Iniciante",
    "Intermediario": "Intermediário",
    "Avancado": "Avançado",
};

for (const [from, to] of Object.entries(enumFixes)) {
    seedSql = seedSql.split(from).join(to);
}

// Also fix exercise_level enums
seedSql = seedSql.replace(/Iniciante/g, "Iniciante")
                 .replace(/Intermediario/g, "Intermediário")
                 .replace(/Avancado/g, "Avançado");

fs.writeFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_final.sql', seedSql, 'utf8');
console.log('Final seed written:', seedSql.length, 'chars');

if (seedSql.includes("Respiração")) console.log('✓ Enum accents restored');