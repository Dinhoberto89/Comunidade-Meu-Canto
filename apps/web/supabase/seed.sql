-- ============================================================
-- DEVELOPMENT SEED DATA - Comunidade Meu Canto
-- ============================================================
-- COMO USAR:
-- 1. PRIMEIRO: Crie os usuários no Supabase Auth (Dashboard ou CLI)
-- 2. DEPOIS: Rode este SQL no Supabase SQL Editor
-- 3. Os UUIDs abaixo devem coincidir com os IDs gerados pelo Auth
--
-- OPÇÃO A - Via Dashboard (mais fácil):
--   Supabase Dashboard → Authentication → Users → "Invite user" ou "Add user"
--   Email: marlid.berto@gmail.com | Senha: 123456@ | Email confirm: true
--   Anote o UUID gerado e substitua ADMIN_UID abaixo
--
-- OPÇÃO B - Via SQL (após criar no Auth):
--   SELECT id FROM auth.users WHERE email = 'marlid.berto@gmail.com';
--   Use o UUID retornado
--
-- OPÇÃO C - Supabase CLI (se tiver access token):
--   supabase db seed --linked
-- ============================================================

-- ============================================================
-- SUBSTITUA ESTES UUIDs PELOS REAIS DO auth.users
-- ============================================================
-- Rode: SELECT id, email FROM auth.users;
-- E substitua abaixo:

-- Admin: marlid.berto@gmail.com / 123456@
-- UUID real do admin (substitua após criar no Auth):
-- \set ADMIN_UID 'uuid-do-admin-aqui'

-- Student 1: ana@email.com / senha123
-- \set ANA_UID 'uuid-da-ana-aqui'

-- Student 2: pedro@email.com / senha123
-- \set PEDRO_UID 'uuid-do-pedro-aqui'

-- Student 3 (pending): maria@email.com / senha123
-- \set MARIA_UID 'uuid-da-maria-aqui'

-- ============================================================
-- LIMPAR DADOS EXISTENTES (apenas dev)
-- ============================================================
TRUNCATE TABLE
  audit_logs,
  stripe_webhook_events,
  subscriptions,
  reminders,
  practice_logs,
  exercise_assignments,
  exercise_materials,
  exercises,
  students,
  profiles
RESTART IDENTITY CASCADE;

-- ============================================================
-- PERFIS (profiles) - VINCULADOS AO auth.users
-- ============================================================
-- IMPORTANTE: Os IDs DEVEM ser os mesmos do auth.users
-- Substitua os UUIDs placeholder pelos reais

-- Admin: Dinho Berto
INSERT INTO profiles (id, role, full_name, avatar_url, phone, birth_date) VALUES
('5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', 'admin', 'Dinho Berto', null, '+55 11 99999-9999', '1985-03-15');

-- Student: Ana Costa
INSERT INTO profiles (id, role, full_name, avatar_url, phone, birth_date) VALUES
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'student', 'Ana Costa', null, '+55 11 98888-8888', '1995-07-22');

-- Student: Pedro Santos
INSERT INTO profiles (id, role, full_name, avatar_url, phone, birth_date) VALUES
('0b922349-d626-4f93-aa45-16262b366abd', 'student', 'Pedro Santos', null, '+55 11 97777-7777', '1992-11-03');

-- Student: Maria Andrade (pending)
INSERT INTO profiles (id, role, full_name, avatar_url, phone, birth_date) VALUES
('924f51a3-ae1d-4ff2-9fa1-bd9fba9191fb', 'student', 'Maria Andrade', null, '+55 11 96666-6666', '1998-01-17');

-- ============================================================
-- STUDENTS (dados extras dos alunos)
-- ============================================================

-- Ana Costa - ativa
INSERT INTO students (id, profile_id, status, goals, preferred_schedule, approved_at, approved_by, login_count, last_login_at) VALUES
('2821d3d3-c61b-4088-a037-5d868b4a6add', '2821d3d3-c61b-4088-a037-5d868b4a6add', 'active',
 '["Melhorar afinação", "Aumentar extensão vocal", "Dominar respiração diafragmática"]',
 '{"days": ["mon", "wed", "fri"], "time": "19:00"}',
 now(), '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', 15, now() - interval '2 hours');

-- Pedro Santos - ativo
INSERT INTO students (id, profile_id, status, goals, preferred_schedule, approved_at, approved_by, login_count, last_login_at) VALUES
('0b922349-d626-4f93-aa45-16262b366abd', '0b922349-d626-4f93-aa45-16262b366abd', 'active',
 '["Técnica de respiração avançada", "Interpretação expressiva", "Controle dinâmico"]',
 '{"days": ["tue", "thu", "sat"], "time": "20:00"}',
 now(), '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', 8, now() - interval '1 day');

-- Maria Andrade - pendente (aguardando aprovação)
INSERT INTO students (id, profile_id, status, goals) VALUES
('924f51a3-ae1d-4ff2-9fa1-bd9fba9191fb', '924f51a3-ae1d-4ff2-9fa1-bd9fba9191fb', 'pending',
 '["Iniciante total - aprender do zero", "Vencer medo de cantar em público"]');

-- ============================================================
-- EXERCÍCIOS (10 exercícios variados)
-- ============================================================

INSERT INTO exercises (id, title, category, level, description, reps, duration_minutes, video_url, video_provider, video_thumbnail_url, audio_url, audio_duration_seconds, tags, is_active, sort_order, created_by, published_at) VALUES

-- 1. Respiração Diafragmática (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  'Respiração Diafragmática',
  'Respiração',
  'Iniciante',
  'Este exercício apresenta a base de toda técnica vocal: a respiração diafragmática.

Função: desenvolver o apoio respiratório, ampliar a capacidade pulmonar e criar estabilidade para sustentar notas longas.

Como executar:
1. Deite-se ou sente-se com a coluna reta
2. Coloque uma mão no abdômen e outra no peito
3. Inspire pelo nariz expandindo o abdômen (não o peito)
4. Expire pela boca contraindo levemente o abdômen
5. Mantenha o ritmo constante e relaxado',
  8, 10,
  'https://videodelivery.net/example1/manifest/video.m3u8',
  'cloudflare_stream',
  'https://videodelivery.net/example1/thumbnails/thumbnail.jpg',
  'https://example.com/audio/respiracao_diafragmatica.mp3',
  480,
  ARRAY['fundamental', 'base', 'apoio', 'iniciante'],
  true, 1,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 2. Respiração Costal (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
  'Respiração Costal - Expansão Lateral',
  'Respiração',
  'Iniciante',
  'Desenvolve a expansão lateral das costelas para maior capacidade pulmonar.

Função: complementar a respiração diafragmática, trabalhar músculos intercostais.

Dica: Coloque as mãos nas costelas inferiores e sinta a expansão lateral ao inspirar.',
  6, 8,
  null, null, null,
  'https://example.com/audio/respiracao_costal.mp3',
  360,
  ARRAY['intercostal', 'expansao', 'complementar'],
  true, 2,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 3. Vocalizes Ascendentes (Intermediário)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  'Vocalizes Ascendentes - Transição de Registros',
  'Vocalizes',
  'Intermediário',
  'Amplie sua extensão vocal com segurança entre os registros.

Função: transição suave entre peito e cabeça, equalização de registros.

Sequência: Dó-Ré-Mi-Fá-Sol-Fá-Mi-Ré-Dó (subindo meio tom a cada repetição).
Mantenha a mesma qualidade tonal em toda a extensão.',
  6, 15,
  'https://videodelivery.net/example3/manifest/video.m3u8',
  'cloudflare_stream',
  'https://videodelivery.net/example3/thumbnails/thumbnail.jpg',
  'https://example.com/audio/vocalizes_ascendentes.mp3',
  720,
  ARRAY['registro', 'transicao', 'extensao', 'intermediario'],
  true, 3,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 4. Vocalizes Descendentes (Intermediário)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
  'Vocalizes Descendentes - Controle do Grave',
  'Vocalizes',
  'Intermediário',
  'Trabalhe a descida controlada mantendo a ressonância.

Função: estabilidade no registro grave, controle de apoio.

Inicie no conforto do médio e desça sem perder a projeção.',
  6, 12,
  null, null, null,
  'https://example.com/audio/vocalizes_descendentes.mp3',
  600,
  ARRAY['grave', 'controle', 'estabilidade'],
  true, 4,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 5. Afinação e Intervalos (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5',
  'Afinação e Intervalos Melódicos',
  'Afinação',
  'Iniciante',
  'Perceba, ajuste e explore os ressonadores naturais da voz.

Função: treinar o ouvido harmônico, desenvolver percepção de afinação.

Exercícios:
1. Uníssono com piano/teclado
2. Intervalos: 2ª menor, 2ª maior, 3ª menor, 3ª maior, 4ª justa, 5ª justa
3. Acordes maiores e menores
4. Ditado melódico simples',
  10, 12,
  'https://videodelivery.net/example5/manifest/video.m3u8',
  'cloudflare_stream',
  'https://videodelivery.net/example5/thumbnails/thumbnail.jpg',
  'https://example.com/audio/afinacao_intervalos.mp3',
  600,
  ARRAY['ouvido', 'intervalos', 'harmonia', 'afinacao'],
  true, 5,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 6. Escalas Maiores e Menores (Intermediário)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6',
  'Escalas Maiores e Menores - Agilidade Tonal',
  'Afinação',
  'Intermediário',
  'Pratique escalas completas em diferentes tonalidades.

Função: agilidade, afinação precisa, conhecimento tonal.

Tonalidades sugeridas: C, G, D, A, E, F, Bb, Eb maiores e seus relativos menores.',
  8, 15,
  null, null, null,
  'https://example.com/audio/escalas_maiores_menores.mp3',
  720,
  ARRAY['escalas', 'tonalidades', 'agilidade', 'teoria'],
  true, 6,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 7. Ressonância de Máscara (Intermediário)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7',
  'Ressonância de Máscara - Projeção e Brilho',
  'Ressonância',
  'Intermediário',
  'Direcione o som para a "máscara" facial (região dos seios nasais).

Função: projeção, brilho vocal, economia de esforço.

Vogais ideais: "Mi", "Ne", "Ni" - mantenha a sensação de vibração no nariz/lábios.
Teste: coloque o dedo no nariz e sinta a vibração ao cantar.',
  8, 10,
  null, null, null,
  'https://example.com/audio/mascara_ressonancia.mp3',
  480,
  ARRAY['mascara', 'projecao', 'brilho', 'ressonancia'],
  true, 7,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 8. Apoio com "S" Contínuo (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8',
  'Apoio Respiratório - "S" Contínuo',
  'Apoio',
  'Iniciante',
  'Mantenha um "S" contínuo e estável pelo maior tempo possível.

Função: controle do fluxo de ar, estabilidade do apoio, resistência.

Meta progressiva:
- Semana 1: 20-30 segundos
- Semana 2: 30-40 segundos
- Semana 3: 40-50 segundos
- Semana 4+: 50-60+ segundos

Dica: O fluxo deve ser constante, sem oscilações.',
  5, 8,
  null, null, null,
  'https://example.com/audio/apoio_s_continuo.mp3',
  360,
  ARRAY['fluxo', 'estabilidade', 'resistencia', 'apoio'],
  true, 8,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 9. Dinâmica e Expressão (Avançado)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9',
  'Dinâmica e Expressão Musical',
  'Interpretação',
  'Avançado',
  'Trabalhe crescendo, decrescendo, pianissimo, fortissimo em uma frase musical.

Função: expressividade, controle dinâmico, musicalidade.

Exercício: escolha uma frase de 4 compassos e cante:
pp → p → mf → f → ff → f → mf → p → pp

Mantenha a afinação e a qualidade tonal em todas as dinâmicas.',
  4, 15,
  null, null, null,
  'https://example.com/audio/dinamica_expressao.mp3',
  720,
  ARRAY['expressao', 'dinamica', 'musicalidade', 'interpretacao'],
  true, 9,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 10. Aquecimento Completo 15 min (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0',
  'Aquecimento Vocal Completo (15 min)',
  'Aquecimento',
  'Iniciante',
  'Sequência completa para preparar a voz antes de cantar.

Estrutura:
1. Alongamento corporal e postura (2 min)
2. Respiração diafragmática (3 min)
3. Vocalizes suaves: "M", "N", "Ng" (3 min)
4. Sirenes suaves (2 min)
5. Vogais abertas em escala (3 min)
6. Articulação: "P-T-K", "B-D-G" (2 min)

Ideal para fazer TODOS OS DIAS antes de estudar ou cantar.',
  1, 15,
  'https://videodelivery.net/example10/manifest/video.m3u8',
  'cloudflare_stream',
  'https://videodelivery.net/example10/thumbnails/thumbnail.jpg',
  'https://example.com/audio/aquecimento_completo.mp3',
  900,
  ARRAY['rotina', 'preparacao', 'diario', 'completo'],
  true, 10,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
);

-- ============================================================
-- MATERIAIS DOS EXERCÍCIOS (PDFs)
-- ============================================================

INSERT INTO exercise_materials (exercise_id, name, file_url, file_size_bytes, mime_type, sort_order) VALUES
-- Respiração Diafragmática
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Guia Ilustrado: Respiração Diafragmática', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1/guia_respiracao.pdf', 245760, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Ficha de Prática Diária - Respiração', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1/ficha_pratica.pdf', 102400, 'application/pdf', 2),

-- Vocalizes Ascendentes
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'Partitura: Vocalizes Ascendentes', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3/partitura_vocalizes.pdf', 180224, 'application/pdf', 1),

-- Afinação e Intervalos
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'Tabela de Intervalos Musicais', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5/tabela_intervalos.pdf', 153600, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'Exercícios de Ditado Melódico', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5/ditado_melodico.pdf', 215040, 'application/pdf', 2),

-- Aquecimento Completo
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0', 'Checklist de Aquecimento Diário', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0/checklist_aquecimento.pdf', 81920, 'application/pdf', 1);

-- ============================================================
-- ATRIBUIÇÕES DE EXERCÍCIOS
-- ============================================================

-- Ana Costa (iniciante/intermediário) - foco em base + progressão
INSERT INTO exercise_assignments (student_id, exercise_id, assigned_by, due_date) VALUES
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Respiração diafragmática
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Respiração costal
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '14 days'),  -- Vocalizes ascendentes
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '14 days'),  -- Afinação
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '21 days'),  -- Ressonância
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '1 day');    -- Aquecimento (diário)

-- Pedro Santos (intermediário/avançado) - foco em técnica + interpretação
INSERT INTO exercise_assignments (student_id, exercise_id, assigned_by, due_date) VALUES
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Vocalizes ascendentes
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Vocalizes descendentes
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '14 days'),  -- Escalas
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '21 days');  -- Dinâmica

-- ============================================================
-- LOGS DE PRÁTICA (exemplos)
-- ============================================================

INSERT INTO practice_logs (student_id, exercise_id, assignment_id, started_at, ended_at, duration_seconds, reps_completed, video_watched_seconds, audio_played_seconds, notes, rating) VALUES
-- Ana - Respiração diafragmática (2 sessões)
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  (SELECT id FROM exercise_assignments WHERE student_id = '2821d3d3-c61b-4088-a037-5d868b4a6add' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  now() - interval '2 days', now() - interval '2 days' + interval '12 minutes', 720, 8, 600, 720, 'Boa sensação de expansão abdominal, mais fácil hoje', 5),

('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  (SELECT id FROM exercise_assignments WHERE student_id = '2821d3d3-c61b-4088-a037-5d868b4a6add' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  now() - interval '1 day', now() - interval '1 day' + interval '10 minutes', 600, 8, 500, 600, 'Consegui manter o fluxo mais estável', 4),

-- Ana - Vocalizes ascendentes
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  (SELECT id FROM exercise_assignments WHERE student_id = '2821d3d3-c61b-4088-a037-5d868b4a6add' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3'),
  now() - interval '3 hours', now() - interval '3 hours' + interval '18 minutes', 1080, 6, 900, 1080, 'Transição ainda instável no Fá#, vou revisar o vídeo', 3),

-- Pedro - Vocalizes ascendentes
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  (SELECT id FROM exercise_assignments WHERE student_id = '0b922349-d626-4f93-aa45-16262b366abd' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3'),
  now() - interval '4 hours', now() - interval '4 hours' + interval '20 minutes', 1200, 6, 1000, 1200, 'Boa transição até o Sol, depois aperta', 4);

-- ============================================================
-- LEMBRETES (REMINDERS)
-- ============================================================

INSERT INTO reminders (title, message, type, target_student_id, priority, created_by, scheduled_for, sent_at, is_read) VALUES
-- Individuais para Ana
('Bem-vinda à Comunidade Meu Canto! 🎵', 'Seu acesso foi liberado pelo prof. Dinho. Comece pelo aquecimento diário (exercício 10) e depois a respiração diafragmática (exercício 1). Qualquer dúvida, me avise!', 'individual', '2821d3d3-c61b-4088-a037-5d868b4a6add', 'normal', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now(), now(), false),

('Novo exercício: Vocalizes Ascendentes', 'O exercício "Vocalizes Ascendentes - Transição de Registros" foi adicionado aos seus estudos. Prazo: 14 dias. Foque na transição suave entre peito e cabeça.', 'individual', '2821d3d3-c61b-4088-a037-5d868b4a6add', 'normal', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now(), now(), false),

-- Globais
('💧 Hidratação Vocal', 'Lembre-se: beba 2 a 3 litros de água por dia. A hidratação é essencial para a saúde das pregas vocais. Evite cafeína e álcool antes de cantar.', 'global', null, 'low', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '1 day', null, false),

('🎯 Dica da Semana: Consistência > Intensidade', 'É melhor praticar 15 minutos todos os dias do que 2 horas uma vez por semana. A memória muscular vocal se constrói com repetição diária.', 'global', null, 'low', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '2 days', null, false),

('📅 Aquecimento Diário', 'Não pule o aquecimento! O exercício "Aquecimento Completo (15 min)" está disponível para todos. Faça antes de qualquer estudo.', 'global', null, 'normal', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '3 days', null, false);

-- ============================================================
-- PERMISSÕES (garantir grants corretos)
-- ============================================================

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;

-- ============================================================
-- INSTRUÇÕES FINAIS
-- ============================================================
/*
APÓS RODAR ESTE SEED:

1. CRIE OS USUÁRIOS NO SUPABASE AUTH:
   Dashboard → Authentication → Users → "Add user"
   
   Admin:
   - Email: marlid.berto@gmail.com
   - Password: 123456@
   - Auto Confirm User: ✅ ON
   - Copie o UUID gerado → substitua '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb' acima
   
   Ana Costa:
   - Email: ana@email.com
   - Password: senha123
   - Auto Confirm: ✅
   - UUID → '2821d3d3-c61b-4088-a037-5d868b4a6add'
   
   Pedro Santos:
   - Email: pedro@email.com
   - Password: senha123
   - Auto Confirm: ✅
   - UUID → '0b922349-d626-4f93-aa45-16262b366abd'
   
   Maria Andrade:
   - Email: maria@email.com
   - Password: senha123
   - Auto Confirm: ✅
   - UUID → '924f51a3-ae1d-4ff2-9fa1-bd9fba9191fb'

2. TESTE O LOGIN:
   - Acesse https://meucanto-web.pages.dev/auth/login
   - Admin: marlid.berto@gmail.com / 123456@
   - Aluna: ana@email.com / senha123

3. VERIFIQUE:
   - Admin vê /admin/dashboard, /admin/students, /admin/exercises
   - Aluna vê /dashboard com exercícios atribuídos
   - ExercisePlayer abre com vídeo/áudio/PDFs
   - Upload de materiais funciona (R2)

4. STRIPE (opcional, depois):
   - Configure STRIPE_* secrets
   - Crie Price ID mensal no Stripe Dashboard
   - Configure webhook: https://meucanto-web.pages.dev/api/stripe/webhook
*/