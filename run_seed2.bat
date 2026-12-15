@echo off
set PAT=sbp_fce62d8bdabb30fefa7fd6ed1c2974b3c53c1eda
set PROJECT=lmirwydgbqbjeengxsoi
set SQL_FILE=C:\Users\Dinho Berto\Documents\Comunidade Meu Canto\seed_final.sql

REM Create JSON with query field
type nul > request.json
echo { "query": > request.json
type "%SQL_FILE%" >> request.json
echo } >> request.json

curl.exe -s -X POST "https://api.supabase.com/v1/projects/%PROJECT%/database/query" ^
  -H "Authorization: Bearer %PAT%" ^
  -H "Content-Type: application/json; charset=utf-8" ^
  --data-binary @request.json ^
  -w "\nHTTP: %%{http_code}\n" ^
  --max-time 180

del request.json