# Fix seed encoding - replace accented chars with ASCII
$seedSql = [IO.File]::ReadAllText("C:\Users\Dinho Berto\Documents\Comunidade Meu Canto\apps\web\supabase\seed.sql", [System.Text.Encoding]::UTF8)

$replacements = @{
    "ã" = "a"; "Ã" = "A"; "á" = "a"; "Á" = "A"; "à" = "a"; "À" = "A"; "â" = "a"; "Â" = "A";
    "é" = "e"; "É" = "E"; "ê" = "e"; "Ê" = "E"; "í" = "i"; "Í" = "I";
    "ó" = "o"; "Ó" = "O"; "ô" = "o"; "Ô" = "O"; "õ" = "o"; "Õ" = "O";
    "ú" = "u"; "Ú" = "U"; "ç" = "c"; "Ç" = "C";
    "ñ" = "n"; "Ñ" = "N";
}

foreach ($kv in $replacements.GetEnumerator()) {
    $seedSql = $seedSql.Replace($kv.Key, $kv.Value)
}

[IO.File]::WriteAllText("C:\Users\Dinho Berto\Documents\Comunidade Meu Canto\seed_ascii.sql", $seedSql, [System.Text.Encoding]::UTF8)
"ASCII seed written: $([IO.File]::ReadAllText('C:\Users\Dinho Berto\Documents\Comunidade Meu Canto\seed_ascii.sql', [System.Text.Encoding]::UTF8).Length) chars"