// Fix seed encoding - replace accented chars with ASCII
const fs = require('fs');

const seedSql = fs.readFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\apps\\web\\supabase\\seed.sql', 'utf8');

const replacements = {
    'ã': 'a', 'Ã': 'A', 'á': 'a', 'Á': 'A', 'à': 'a', 'À': 'A', 'â': 'a', 'Â': 'A',
    'é': 'e', 'É': 'E', 'ê': 'e', 'Ê': 'E', 'í': 'i', 'Í': 'I',
    'ó': 'o', 'Ó': 'O', 'ô': 'o', 'Ô': 'O', 'õ': 'o', 'Õ': 'O',
    'ú': 'u', 'Ú': 'U', 'ç': 'c', 'Ç': 'C',
    'ñ': 'n', 'Ñ': 'N',
};

let fixedSql = seedSql;
for (const [from, to] of Object.entries(replacements)) {
    fixedSql = fixedSql.split(from).join(to);
}

fs.writeFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_ascii.sql', fixedSql, 'utf8');
console.log('ASCII seed written:', fixedSql.length, 'chars');

// Test
if (fixedSql.includes('Melhorar afinacao')) console.log('✓ Accents replaced');