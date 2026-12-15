// Fix seed: replace JSON array syntax with PostgreSQL array syntax
const fs = require('fs');

let seedSql = fs.readFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_ascii.sql', 'utf8');

// Fix TEXT[] array literals: ['a', 'b'] -> ARRAY['a', 'b']
// This regex finds patterns like '["item1", "item2"]' in INSERT VALUES and converts to ARRAY['item1', 'item2']
seedSql = seedSql.replace(
    /'\[([^\]]+)\]'/g,
    (match, content) => {
        // Split by comma, trim quotes and spaces
        const items = content.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
        return "ARRAY['" + items.join("','") + "']";
    }
);

// Also fix any remaining JSON-style arrays in other contexts
// e.g., preferred_schedule JSONB should stay as JSON

fs.writeFileSync('C:\\Users\\Dinho Berto\\Documents\\Comunidade Meu Canto\\seed_fixed.sql', seedSql, 'utf8');
console.log('Fixed seed written:', seedSql.length, 'chars');

// Test
if (seedSql.includes("ARRAY['Melhorar afinacao'")) console.log('✓ Arrays fixed');