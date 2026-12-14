# Comunidade Meu Canto 🎵

Plataforma online de ensino de canto para a **Comunidade Meu Canto**, fundada por **Dinho Berto**.

## 🚀 Stack Tecnológica

| Camada | Tecnologia |
|--------|------------|
| **Framework** | Astro 4 + React (ilhas de interatividade) |
| **Hospedagem** | Cloudflare Pages |
| **Auth + DB** | Supabase (PostgreSQL + Auth + Storage) |
| **Vídeos** | Cloudflare Stream (DRM, streaming adaptativo) |
| **Pagamentos** | Stripe Subscriptions (mensal recorrente) |
| **Design System** | Pacote npm `@meucanto/ui` + Storybook |
| **Monorepo** | pnpm workspaces (`apps/web` + `packages/ui`) |
| **Estilização** | CSS Custom Properties + Tailwind CSS (tokens sync) |

## 📁 Estrutura do Projeto

```
comunidade-meu-canto/
├── apps/
│   └── web/                    # Aplicação Astro principal
│       ├── src/
│       │   ├── components/     # Componentes React (ilhas)
│       │   ├── layouts/        # Layouts Astro
│       │   ├── pages/          # Páginas + API Routes
│       │   ├── lib/            # Clients (Supabase, Stripe, Cloudflare)
│       │   ├── styles/         # Estilos globais + tokens
│       │   └── middleware.ts   # Auth middleware
│       ├── supabase/
│       │   └── migrations/     # Schema SQL
│       ├── wrangler.toml       # Cloudflare Pages config
│       └── package.json
├── packages/
│   └── ui/                     # Design System (@meucanto/ui)
│       ├── src/
│       │   ├── tokens/         # Design tokens (CSS vars)
│       │   ├── components/     # Componentes React reutilizáveis
│       │   ├── global.css      # Reset + base styles
│       │   └── index.ts        # Exports principais
│       ├── .storybook/         # Storybook config
│       └── package.json
├── pnpm-workspace.yaml
├── package.json
├── tsconfig.json
└── .env.example
```

## 🎨 Design System

O Design System (`@meucanto/ui`) é publicado como pacote npm independente com:

- **Tokens**: Cores, espaçamento, tipografia, bordas, sombras, transições
- **Componentes**: Button, Input/Textarea/Select, Card, Avatar, Badge, Modal/Toast
- **Storybook**: Documentação visual em `pnpm storybook`
- **Build**: Vite + TypeScript + CSS-in-JS (zero runtime)

### Tokens Principais

```css
/* Cores */
--color-bg: #0A1526;
--color-gold: #D9B96E;
--color-blue-glow: #4A7BC8;

/* Tipografia */
--font-display: 'Manrope';
--font-ui: 'Inter';

/* Espaçamento (base 4px) */
--space-4: 1rem;  /* 16px */
--space-6: 1.5rem; /* 24px */
```

## 🛠️ Setup Local

### Pré-requisitos

- Node.js 20+
- pnpm 9+
- Conta Supabase
- Conta Cloudflare (Stream + Pages)
- Conta Stripe

### Instalação

```bash
# Clone e instale dependências
cd comunidade-meu-canto
pnpm install

# Configure variáveis de ambiente
cp .env.example .env.local
# Edite .env.local com suas credenciais

# Inicie Supabase local (opcional)
pnpm --filter web db:push

# Desenvolvimento
pnpm dev          # Inicia Astro dev server (porta 4321)
pnpm storybook    # Inicia Storybook do Design System (porta 6006)
```

### Variáveis de Ambiente (.env.local)

```env
# Supabase
PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
SUPABASE_SERVICE_ROLE_KEY=sua-service-role-key

# Cloudflare Stream
CLOUDFLARE_STREAM_ACCOUNT_ID=seu-account-id
CLOUDFLARE_STREAM_API_TOKEN=seu-api-token
CLOUDFLARE_STREAM_SIGNING_KEY=sua-signing-key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_MONTHLY=price_...

# App
PUBLIC_APP_URL=http://localhost:4321
PUBLIC_APP_NAME="Comunidade Meu Canto"
```

## 📦 Scripts Principais

```bash
# Desenvolvimento
pnpm dev              # Astro dev server
pnpm storybook        # Storybook UI

# Build
pnpm build            # Build tudo (web + ui)
pnpm build:web        # Build apenas web
pnpm build:ui         # Build Design System

# Qualidade
pnpm lint             # ESLint
pnpm format           # Prettier
pnpm check-types      # TypeScript check

# Database
pnpm db:push          # Push migrations para Supabase
pnpm db:studio        # Abre Supabase Studio

# Deploy
pnpm build:web && cd apps/web && pnpm exec wrangler pages deploy dist --project-name=meucanto-web
```

## 🗄️ Schema do Banco (Principais Tabelas)

| Tabela | Descrição |
|--------|-----------|
| `profiles` | Extensão de `auth.users` com role (student/admin) |
| `students` | Dados específicos do aluno (status, goals, schedule) |
| `exercises` | Exercícios vocais (categoria, nível, vídeo, áudio, PDFs) |
| `exercise_materials` | PDFs/anexos dos exercícios |
| `exercise_assignments` | Atribuições aluno ↔ exercício (many-to-many) |
| `practice_logs` | Logs de prática (tempo, reps, rating) |
| `reminders` | Lembretes globais ou individuais |
| `subscriptions` | Assinaturas Stripe |
| `audit_logs` | Log de ações administrativas |

**Row Level Security (RLS)** habilitado em todas as tabelas.

## 🎬 Fluxo de Vídeo (Cloudflare Stream)

1. **Admin** cria exercício → gera **Direct Upload URL** assinada
2. **Upload** direto do navegador para Cloudflare (até 1h, 50GB)
3. **Cloudflare** processa: transcodifica, gera thumbnails, DRM
4. **Webhook** `video.ready` → atualiza status no Supabase
5. **Aluno** assiste via **Signed URL** (expira em 1h) no player Cloudflare

## 💳 Fluxo de Pagamento (Stripe)

1. **Aluno** clica "Assinar" → cria **Checkout Session** (7 dias trial)
2. **Stripe** redireciona para checkout hospedado
3. **Webhook** `customer.subscription.created` → ativa aluno no Supabase
4. **Aluno** acessa **Billing Portal** para gerenciar assinatura
5. **Webhooks** mantêm status sincronizado (paid, failed, canceled)

## 👥 Roles & Permissões

| Role | Acesso |
|------|--------|
| **Admin** | Dashboard admin, CRUD exercícios, gestão alunos, atribuições, lembretes, analytics, Stripe |
| **Student** | Dashboard aluno, exercícios atribuídos, player vídeo/áudio, PDFs, progresso, lembretes |

## 📱 Páginas Principais

### Público
- `/` - Landing page
- `/auth/login` - Login
- `/auth/register` - Solicitar acesso

### Aluno (autenticado)
- `/dashboard` - Home com exercícios atribuídos
- `/dashboard/exercises/:id` - Player do exercício (vídeo + áudio + PDFs)
- `/dashboard/materials` - Biblioteca de materiais
- `/dashboard/profile` - Perfil e assinatura

### Admin (autenticado + role=admin)
- `/admin/dashboard` - Visão geral + ações rápidas
- `/admin/students` - Gestão alunos (aprovar, atribuir, ver progresso)
- `/admin/exercises` - Repositório de exercícios (CRUD)
- `/admin/exercises/new` - Criar exercício (upload vídeo/áudio/PDF)
- `/admin/reminders` - Criar lembretes globais/individuais

## 🚀 Deploy Cloudflare Pages

**Status:** ✅ projeto `meucanto-web` criado e publicado.

| Item | Valor |
|------|-------|
| Produção | https://meucanto-web.pages.dev |
| Projeto | `meucanto-web` |
| Account ID | `418b69cdc3fadf9e9eb790448c59b646` |
| Modo | SSR (`@astrojs/cloudflare`) |

```bash
# Build local para testar
pnpm build:web

# Deploy via Wrangler (a partir de apps/web)
cd apps/web
pnpm exec wrangler pages deploy dist --project-name=meucanto-web --branch=master
```

### Variáveis no Cloudflare Dashboard

Adicione todas as variáveis do `.env.example` em **Workers & Pages → meucanto-web → Settings → Variables and Secrets**.

📖 Guia completo (env vars, CI/CD, Stream, domínio): [`docs/CLOUDFLARE.md`](docs/CLOUDFLARE.md)

## 📚 Roadmap (8-10 semanas)

### Sprint 1-2: Foundation ✅
- [x] Monorepo + Design System + Storybook
- [x] Astro + Supabase Auth + Middleware
- [x] Landing page + Auth pages
- [x] Database schema + RLS

### Sprint 3-4: Student Core
- [ ] Dashboard aluno completo
- [ ] Player de exercício (vídeo Cloudflare + áudio + PDFs)
- [ ] Progress tracking + practice logs
- [ ] Perfil + assinatura Stripe

### Sprint 5-6: Admin Core
- [ ] Dashboard admin + stats
- [ ] Gestão alunos (aprovar, suspender, ver progresso)
- [ ] Repositório exercícios (CRUD + upload)
- [ ] Atribuição exercícios (individual/lote)

### Sprint 7-8: Polish & Launch
- [ ] Lembretes/notificações
- [ ] Email templates (Supabase Auth + Resend)
- [ ] Testes E2E (Playwright)
- [ ] Analytics (Plausible/GA)
- [ ] Documentação + onboarding

### Pós-MVP
- [ ] App mobile (React Native/Expo)
- [ ] Comunidade/fórum
- [ ] Agendamento aulas ao vivo
- [ ] Certificados de conclusão
- [ ] Marketplace de exercícios

## 🤝 Contribuindo

1. Fork o projeto
2. Crie branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'feat: adiciona nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra Pull Request

## 📄 Licença

Proprietário - Comunidade Meu Canto. Todos os direitos reservados.

---

**Desenvolvido com ❤️ para cantores que querem evoluir sua voz.**