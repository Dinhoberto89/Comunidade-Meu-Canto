# Design System - Comunidade Meu Canto

## Visão Geral
Plataforma online de ensino de canto "Comunidade Meu Canto" (fundador/professor: Dinho Berto) com interface moderna e responsiva, Design System próprio, e integração com Cloudflare Pages, Cloudflare Stream, Supabase e Stripe.

## Stack Tecnológica
- **Framework**: Astro 4 + React Islands
- **Styling**: Tailwind CSS + Design System próprio (@meucanto/ui)
- **Deploy**: Cloudflare Pages (SSR com @astrojs/cloudflare)
- **Vídeos**: Cloudflare Stream (DRM, streaming adaptativo)
- **Auth/DB**: Supabase (PostgreSQL + Auth + RLS + Storage)
- **Pagamentos**: Stripe Subscriptions (mensal recorrente, trial 7 dias)
- **Monorepo**: pnpm workspaces (apps/web + packages/ui + packages/shared)

## Estrutura do Projeto
```
comunidade-meu-canto/
├── apps/web/                 # App Astro principal
│   ├── src/
│   │   ├── components/       # React components (ExercisePlayer, StudentDashboard, etc)
│   │   ├── layouts/          # Astro layouts (Layout.astro, DashboardLayout.astro)
│   │   ├── pages/            # Astro pages (auth, dashboard, admin, api)
│   │   ├── lib/              # Clients (Supabase, Stripe, Cloudflare)
│   │   └── styles/           # Global styles + Tailwind
│   └── supabase/             # Migrations + seed
├── packages/ui/              # Design System (@meucanto/ui)
│   ├── src/
│   │   ├── tokens/           # Design tokens (colors, spacing, typography, shadows)
│   │   └── components/       # React components (Button, Input, Card, Modal, etc)
│   └── .storybook/           # Storybook config
└── packages/shared/          # Tipos e utils compartilhados
```

## Design System Atual (@meucanto/ui)

### Tokens
- **Cores**: Dark navy (#0A1526), Gold (#D9B96E), Blue (#4A7BC8), Semantic colors
- **Tipografia**: Manrope (display), Inter (UI), fluid scaling
- **Espaçamento**: Escala 4px (--space-1 a --space-24)
- **Sombras**: 12 níveis + brand shadows (blue/gold)
- **Bordas**: 8 raios + 4 estilos

### Componentes
- **Button**: 5 variants × 4 sizes = 20 combos
- **Input**: 5 states (default, focus, error, disabled, with icon)
- **Cards**: 4 variants (default, elevated, outlined, interactive)
- **Modals**: 4 variants (default, confirm, fullscreen, bottom sheet)
- **Avatars**: 6 sizes + 4 status indicators
- **Badges**: 7 variants
- **Tables**: Data table com sorting, pagination, row actions

## Páginas Principais

### Público
- `/` - Landing page
- `/auth/login` - Login
- `/auth/register` - Registro (solicita acesso)
- `/auth/callback` - Callback Supabase Auth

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

## Integrações

### Cloudflare Stream
- Upload direto do navegador (signed URLs)
- Transcodificação automática, thumbnails, DRM
- Signed URLs para playback (expira em 1h)

### Supabase
- Auth (email/senha, OAuth, MFA)
- PostgreSQL com RLS em todas as tabelas
- Realtime para progresso em tempo real
- Storage para PDFs/imagens

### Stripe
- Subscription mensal recorrente com trial 7 dias
- Checkout Session + Billing Portal
- Webhooks para sincronização

## Objetivo da Redesign
Modernizar a interface com:
1. Visual mais contemporâneo e profissional
2. Melhor hierarquia visual e tipografia
3. Componentes mais polidos e consistentes
4. Melhor UX no player de exercícios
5. Dashboard admin mais intuitivo
5. Landing page mais conversiva

## Tom e Vibe
- **Tom**: Editorial (consumer/family) - confiável, acolhedor, profissional
- **Vibe**: "Acolhedor, técnico mas acessível, inspirador, confiável"
- **Cor âncora**: Gold (#D9B96E) + Blue (#4A7BC8)

## Material Disponível
- Logo: favicon.svg (ícone de microfone/nota musical)
- Cores atuais: Dark navy (#0A1526), Gold (#D9B96E), Blue (#4A7BC8)
- Tipografia: Manrope (display), Inter (UI)
- Imagens: Placeholders atuais, precisa de fotos reais do professor/estúdio
- Copy: Textos em português brasileiro

## Constraints
- Manter compatibilidade com Astro + React Islands
- Manter integração Supabase/Stripe/Cloudflare
- Manter Design System como pacote separado
- Manter monorepo pnpm
- Deploy Cloudflare Pages (SSR)