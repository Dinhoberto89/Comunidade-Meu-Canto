@echo off
set PAT=sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda
set PROJECT=lmirwydgbqbjeengxsoi
set SQL_FILE=C:\Users\Dinho Berto\Documents\Comunidade Meu Canto\seed_final.sql

curl.exe -s -X POST "https://api.supabase.com/v1/projects/%PROJECT%/database/query" ^
  -H "Authorization: Bearer %PAT%" ^
  -H "Content-Type: application/json; charset=utf-8" ^
  --data-binary @"%SQL_FILE%" ^
  -w "\nHTTP: %%{http_code}\n" ^
  --max-time 180