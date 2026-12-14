# ☁️ Integração Cloudflare

Documentação do deploy e da infraestrutura na Cloudflare para a plataforma **Comunidade Meu Canto**.

---

## Resumo

| Item | Valor |
|------|-------|
| Conta Cloudflare | `Marlid.berto@gmail.com's Account` |
| Account ID | `418b69cdc3fadf9e9eb790448c59b646` |
| Projeto | `meucanto-web` (Cloudflare Pages) |
| URL de produção | https://meucanto-web.pages.dev |
| Branch de produção | `master` |
| Build output | `apps/web/dist` |
| Adapter | `@astrojs/cloudflare` (SSR / Pages Functions) |
| Workers subdomain | `marlid-berto.workers.dev` |

O app roda em **modo SSR** (`output: 'server'`) porque usa `middleware.ts`
(autenticação/RBAC) e as rotas em `src/pages/api/**`.

---

## Configuração no repositório

`apps/web/wrangler.toml`:

```toml
name = "meucanto-web"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]
pages_build_output_dir = "./dist"
```

- `nodejs_compat` é obrigatório: Astro SSR + Stripe + Supabase usam APIs do Node.
- `pages_build_output_dir` aponta para o output do `astro build` (que inclui `_worker.js`).

---

## Deploy manual

```bash
# 1. Build do app
pnpm run build:web

# 2. Deploy para Cloudflare Pages
cd apps/web
npx wrangler pages deploy dist --project-name=meucanto-web --branch=master
```

> No Windows deste projeto o `npx` pode estar bloqueado por Execution Policy.
> Use o binário local: `node_modules\.bin\wrangler.cmd`.
> Uma alternativa é `pnpm exec wrangler ...`.

---

## Variáveis de ambiente (Cloudflare Pages)

Configure em **Workers & Pages → meucanto-web → Settings → Variables and Secrets**
(ou via CLI: `wrangler pages secret put <NOME> --project-name=meucanto-web`).

| Variável | Tipo | Onde obter |
|----------|------|-----------|
| `PUBLIC_SUPABASE_URL` | texto | Supabase → Project Settings → API |
| `PUBLIC_SUPABASE_ANON_KEY` | texto | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | **secret** | Supabase → Project Settings → API |
| `CLOUDFLARE_STREAM_ACCOUNT_ID` | texto | Dashboard Cloudflare → Stream |
| `CLOUDFLARE_STREAM_API_TOKEN` | **secret** | Dashboard Cloudflare → Stream → API token |
| `CLOUDFLARE_STREAM_SIGNING_KEY` | **secret** | Dashboard Cloudflare → Stream → Signing keys |
| `STRIPE_SECRET_KEY` | **secret** | Stripe → Developers → API keys |
| `STRIPE_PUBLISHABLE_KEY` | texto | Stripe → Developers → API keys |
| `STRIPE_WEBHOOK_SECRET` | **secret** | Stripe → Webhooks |
| `STRIPE_PRICE_ID_MONTHLY` | texto | Stripe → Products |
| `PUBLIC_APP_URL` | texto | `https://meucanto-web.pages.dev` (ou domínio próprio) |

Enquanto essas variáveis não forem configuradas:

- `/` e `/auth/login` respondem **200** (páginas funcionam);
- `/dashboard` e `/api/*` respondem **500** (precisam do Supabase).

---

## CI/CD (GitHub Actions)

Workflow: `.github/workflows/ci.yml`

- `build`: instala, roda type check (não-bloqueante), builda Design System + Web e publica artifact.
- `deploy`: em push para `master`, publica no Cloudflare Pages com `cloudflare/wrangler-action@v3`.
- `deploy-preview`: em Pull Request, publica um preview.

### Secrets necessários no GitHub

**Obrigatórios para o deploy:**

| Secret | Descrição |
|--------|-----------|
| `CLOUDFLARE_API_TOKEN` | API Token com permissão **Cloudflare Pages: Edit** + **Account: Read** |
| `CLOUDFLARE_ACCOUNT_ID` | `418b69cdc3fadf9e9eb790448c59b646` |

**Recomendados (build/render):**

`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`,
`STRIPE_PRICE_ID_MONTHLY`, `CLOUDFLARE_STREAM_ACCOUNT_ID`,
`CLOUDFLARE_STREAM_API_TOKEN`, `CLOUDFLARE_STREAM_SIGNING_KEY`, `PUBLIC_APP_URL`.

---

## Cloudflare Stream (vídeos das aulas)

A integração de código já existe:

- `apps/web/src/lib/cloudflare/stream.ts` — upload direto, signed URLs, player, thumbnails.
- `apps/web/src/pages/api/cloudflare/stream/[action].ts` — endpoints `direct-upload` e `signed-url`.

**Pendente:** habilitar o **Stream** na conta (é um produto pago, precisa de
assinatura/método de pagamento) e criar um **API Token do Stream** com permissão de edição.
Depois configurar `CLOUDFLARE_STREAM_ACCOUNT_ID`, `CLOUDFLARE_STREAM_API_TOKEN` e
`CLOUDFLARE_STREAM_SIGNING_KEY`.

> A conta autenticada atualmente **não** tem o Stream habilitado (a API retorna 403
> por falta de permissão no escopo). Isso não bloqueia o deploy do site.

---

## Domínio próprio

A conta Cloudflare **não possui nenhuma zona/domínio** no momento (`zones = 0`).

Para usar `meucanto.com.br`:

1. Adicionar o domínio em **Cloudflare → Add a site** (`meucanto.com.br`).
2. Trocar os nameservers no registrador (ex.: Registro.br) para os da Cloudflare.
3. Em **Pages → meucanto-web → Custom domains → Set up a domain**, adicionar
   `meucanto.com.br` e `www.meucanto.com.br`.
4. Atualizar `PUBLIC_APP_URL` e o `site` em `apps/web/astro.config.mjs`.

---

## Comandos úteis

```bash
# Listar deployments
wrangler pages deployment list --project-name=meucanto-web

# Logs em tempo real (só funciona com Functions)
wrangler pages deployment tail --project-name=meucanto-web

# Testar o build com runtime do Cloudflare localmente
pnpm run build:web
wrangler pages dev apps/web/dist
```
