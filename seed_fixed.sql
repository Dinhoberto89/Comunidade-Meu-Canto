-- ============================================================
-- DEVELOPMENT SEED DATA - Comunidade Meu Canto
-- ============================================================
-- COMO USAR:
-- 1. PRIMEIRO: Crie os usuarios no Supabase Auth (Dashboard ou CLI)
-- 2. DEPOIS: Rode este SQL no Supabase SQL Editor
-- 3. Os UUIDs abaixo devem coincidir com os IDs gerados pelo Auth
--
-- OPCAO A - Via Dashboard (mais facil):
--   Supabase Dashboard → Authentication → Users → "Invite user" ou "Add user"
--   Email: marlid.berto@gmail.com | Senha: 123456@ | Email confirm: true
--   Anote o UUID gerado e substitua ADMIN_UID abaixo
--
-- OPCAO B - Via SQL (apos criar no Auth):
--   SELECT id FROM auth.users WHERE email = 'marlid.berto@gmail.com';
--   Use o UUID retornado
--
-- OPCAO C - Supabase CLI (se tiver access token):
--   supabase db seed --linked
-- ============================================================

-- ============================================================
-- SUBSTITUA ESTES UUIDs PELOS REAIS DO auth.users
-- ============================================================
-- Rode: SELECT id, email FROM auth.users;
-- E substitua abaixo:

-- Admin: marlid.berto@gmail.com / 123456@
-- UUID real do admin (substitua apos criar no Auth):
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
 ARRAY['Melhorar afinacao','Aumentar extensao vocal','Dominar respiracao diafragmatica'],
 '{"days": ["mon", "wed", "fri"], "time": "19:00"}',
 now(), '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', 15, now() - interval '2 hours');

-- Pedro Santos - ativo
INSERT INTO students (id, profile_id, status, goals, preferred_schedule, approved_at, approved_by, login_count, last_login_at) VALUES
('0b922349-d626-4f93-aa45-16262b366abd', '0b922349-d626-4f93-aa45-16262b366abd', 'active',
 ARRAY['Tecnica de respiracao avancada','Interpretacao expressiva','Controle dinamico'],
 '{"days": ["tue", "thu", "sat"], "time": "20:00"}',
 now(), '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', 8, now() - interval '1 day');

-- Maria Andrade - pendente (aguardando aprovacao)
INSERT INTO students (id, profile_id, status, goals) VALUES
('924f51a3-ae1d-4ff2-9fa1-bd9fba9191fb', '924f51a3-ae1d-4ff2-9fa1-bd9fba9191fb', 'pending',
 ARRAY['Iniciante total - aprender do zero','Vencer medo de cantar em publico']);

-- ============================================================
-- EXERCICIOS (10 exercicios variados)
-- ============================================================

INSERT INTO exercises (id, title, category, level, description, reps, duration_minutes, video_url, video_provider, video_thumbnail_url, audio_url, audio_duration_seconds, tags, is_active, sort_order, created_by, published_at) VALUES

-- 1. Respiracao Diafragmatica (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  'Respiracao Diafragmatica',
  'Respiracao',
  'Iniciante',
  'Este exercicio apresenta a base de toda tecnica vocal: a respiracao diafragmatica.

Funcao: desenvolver o apoio respiratorio, ampliar a capacidade pulmonar e criar estabilidade para sustentar notas longas.

Como executar:
1. Deite-se ou sente-se com a coluna reta
2. Coloque uma mao no abdomen e outra no peito
3. Inspire pelo nariz expandindo o abdomen (nao o peito)
4. Expire pela boca contraindo levemente o abdomen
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

-- 2. Respiracao Costal (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
  'Respiracao Costal - Expansao Lateral',
  'Respiracao',
  'Iniciante',
  'Desenvolve a expansao lateral das costelas para maior capacidade pulmonar.

Funcao: complementar a respiracao diafragmatica, trabalhar musculos intercostais.

Dica: Coloque as maos nas costelas inferiores e sinta a expansao lateral ao inspirar.',
  6, 8,
  null, null, null,
  'https://example.com/audio/respiracao_costal.mp3',
  360,
  ARRAY['intercostal', 'expansao', 'complementar'],
  true, 2,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 3. Vocalizes Ascendentes (Intermediario)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  'Vocalizes Ascendentes - Transicao de Registros',
  'Vocalizes',
  'Intermediario',
  'Amplie sua extensao vocal com seguranca entre os registros.

Funcao: transicao suave entre peito e cabeca, equalizacao de registros.

Sequencia: Do-Re-Mi-Fa-Sol-Fa-Mi-Re-Do (subindo meio tom a cada repeticao).
Mantenha a mesma qualidade tonal em toda a extensao.',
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

-- 4. Vocalizes Descendentes (Intermediario)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
  'Vocalizes Descendentes - Controle do Grave',
  'Vocalizes',
  'Intermediario',
  'Trabalhe a descida controlada mantendo a ressonancia.

Funcao: estabilidade no registro grave, controle de apoio.

Inicie no conforto do medio e desca sem perder a projecao.',
  6, 12,
  null, null, null,
  'https://example.com/audio/vocalizes_descendentes.mp3',
  600,
  ARRAY['grave', 'controle', 'estabilidade'],
  true, 4,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 5. Afinacao e Intervalos (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5',
  'Afinacao e Intervalos Melodicos',
  'Afinacao',
  'Iniciante',
  'Perceba, ajuste e explore os ressonadores naturais da voz.

Funcao: treinar o ouvido harmonico, desenvolver percepcao de afinacao.

Exercicios:
1. Unissono com piano/teclado
2. Intervalos: 2ª menor, 2ª maior, 3ª menor, 3ª maior, 4ª justa, 5ª justa
3. Acordes maiores e menores
4. Ditado melodico simples',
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

-- 6. Escalas Maiores e Menores (Intermediario)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6',
  'Escalas Maiores e Menores - Agilidade Tonal',
  'Afinacao',
  'Intermediario',
  'Pratique escalas completas em diferentes tonalidades.

Funcao: agilidade, afinacao precisa, conhecimento tonal.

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

-- 7. Ressonancia de Mascara (Intermediario)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7',
  'Ressonancia de Mascara - Projecao e Brilho',
  'Ressonancia',
  'Intermediario',
  'Direcione o som para a "mascara" facial (regiao dos seios nasais).

Funcao: projecao, brilho vocal, economia de esforco.

Vogais ideais: "Mi", "Ne", "Ni" - mantenha a sensacao de vibracao no nariz/labios.
Teste: coloque o dedo no nariz e sinta a vibracao ao cantar.',
  8, 10,
  null, null, null,
  'https://example.com/audio/mascara_ressonancia.mp3',
  480,
  ARRAY['mascara', 'projecao', 'brilho', 'ressonancia'],
  true, 7,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 8. Apoio com "S" Continuo (Iniciante)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8',
  'Apoio Respiratorio - "S" Continuo',
  'Apoio',
  'Iniciante',
  'Mantenha um "S" continuo e estavel pelo maior tempo possivel.

Funcao: controle do fluxo de ar, estabilidade do apoio, resistencia.

Meta progressiva:
- Semana 1: 20-30 segundos
- Semana 2: 30-40 segundos
- Semana 3: 40-50 segundos
- Semana 4+: 50-60+ segundos

Dica: O fluxo deve ser constante, sem oscilacoes.',
  5, 8,
  null, null, null,
  'https://example.com/audio/apoio_s_continuo.mp3',
  360,
  ARRAY['fluxo', 'estabilidade', 'resistencia', 'apoio'],
  true, 8,
  '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb',
  now()
),

-- 9. Dinamica e Expressao (Avancado)
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9',
  'Dinamica e Expressao Musical',
  'Interpretacao',
  'Avancado',
  'Trabalhe crescendo, decrescendo, pianissimo, fortissimo em uma frase musical.

Funcao: expressividade, controle dinamico, musicalidade.

Exercicio: escolha uma frase de 4 compassos e cante:
pp → p → mf → f → ff → f → mf → p → pp

Mantenha a afinacao e a qualidade tonal em todas as dinamicas.',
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
  'Sequencia completa para preparar a voz antes de cantar.

Estrutura:
1. Alongamento corporal e postura (2 min)
2. Respiracao diafragmatica (3 min)
3. Vocalizes suaves: "M", "N", "Ng" (3 min)
4. Sirenes suaves (2 min)
5. Vogais abertas em escala (3 min)
6. Articulacao: "P-T-K", "B-D-G" (2 min)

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
-- MATERIAIS DOS EXERCICIOS (PDFs)
-- ============================================================

INSERT INTO exercise_materials (exercise_id, name, file_url, file_size_bytes, mime_type, sort_order) VALUES
-- Respiracao Diafragmatica
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Guia Ilustrado: Respiracao Diafragmatica', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1/guia_respiracao.pdf', 245760, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Ficha de Pratica Diaria - Respiracao', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1/ficha_pratica.pdf', 102400, 'application/pdf', 2),

-- Vocalizes Ascendentes
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'Partitura: Vocalizes Ascendentes', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3/partitura_vocalizes.pdf', 180224, 'application/pdf', 1),

-- Afinacao e Intervalos
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'Tabela de Intervalos Musicais', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5/tabela_intervalos.pdf', 153600, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'Exercicios de Ditado Melodico', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5/ditado_melodico.pdf', 215040, 'application/pdf', 2),

-- Aquecimento Completo
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0', 'Checklist de Aquecimento Diario', 'https://meucanto-materials.418b69cdc3fadf9e9eb790448c59b646.r2.cloudflarestorage.com/exercises/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0/checklist_aquecimento.pdf', 81920, 'application/pdf', 1);

-- ============================================================
-- ATRIBUICOES DE EXERCICIOS
-- ============================================================

-- Ana Costa (iniciante/intermediario) - foco em base + progressao
INSERT INTO exercise_assignments (student_id, exercise_id, assigned_by, due_date) VALUES
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Respiracao diafragmatica
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Respiracao costal
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '14 days'),  -- Vocalizes ascendentes
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '14 days'),  -- Afinacao
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '21 days'),  -- Ressonancia
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '1 day');    -- Aquecimento (diario)

-- Pedro Santos (intermediario/avancado) - foco em tecnica + interpretacao
INSERT INTO exercise_assignments (student_id, exercise_id, assigned_by, due_date) VALUES
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Vocalizes ascendentes
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '7 days'),   -- Vocalizes descendentes
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '14 days'),  -- Escalas
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '21 days');  -- Dinamica

-- ============================================================
-- LOGS DE PRATICA (exemplos)
-- ============================================================

INSERT INTO practice_logs (student_id, exercise_id, assignment_id, started_at, ended_at, duration_seconds, reps_completed, video_watched_seconds, audio_played_seconds, notes, rating) VALUES
-- Ana - Respiracao diafragmatica (2 sessoes)
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  (SELECT id FROM exercise_assignments WHERE student_id = '2821d3d3-c61b-4088-a037-5d868b4a6add' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  now() - interval '2 days', now() - interval '2 days' + interval '12 minutes', 720, 8, 600, 720, 'Boa sensacao de expansao abdominal, mais facil hoje', 5),

('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  (SELECT id FROM exercise_assignments WHERE student_id = '2821d3d3-c61b-4088-a037-5d868b4a6add' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  now() - interval '1 day', now() - interval '1 day' + interval '10 minutes', 600, 8, 500, 600, 'Consegui manter o fluxo mais estavel', 4),

-- Ana - Vocalizes ascendentes
('2821d3d3-c61b-4088-a037-5d868b4a6add', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  (SELECT id FROM exercise_assignments WHERE student_id = '2821d3d3-c61b-4088-a037-5d868b4a6add' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3'),
  now() - interval '3 hours', now() - interval '3 hours' + interval '18 minutes', 1080, 6, 900, 1080, 'Transicao ainda instavel no Fa#, vou revisar o video', 3),

-- Pedro - Vocalizes ascendentes
('0b922349-d626-4f93-aa45-16262b366abd', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  (SELECT id FROM exercise_assignments WHERE student_id = '0b922349-d626-4f93-aa45-16262b366abd' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3'),
  now() - interval '4 hours', now() - interval '4 hours' + interval '20 minutes', 1200, 6, 1000, 1200, 'Boa transicao ate o Sol, depois aperta', 4);

-- ============================================================
-- LEMBRETES (REMINDERS)
-- ============================================================

INSERT INTO reminders (title, message, type, target_student_id, priority, created_by, scheduled_for, sent_at, is_read) VALUES
-- Individuais para Ana
('Bem-vinda a Comunidade Meu Canto! 🎵', 'Seu acesso foi liberado pelo prof. Dinho. Comece pelo aquecimento diario (exercicio 10) e depois a respiracao diafragmatica (exercicio 1). Qualquer duvida, me avise!', 'individual', '2821d3d3-c61b-4088-a037-5d868b4a6add', 'normal', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now(), now(), false),

('Novo exercicio: Vocalizes Ascendentes', 'O exercicio "Vocalizes Ascendentes - Transicao de Registros" foi adicionado aos seus estudos. Prazo: 14 dias. Foque na transicao suave entre peito e cabeca.', 'individual', '2821d3d3-c61b-4088-a037-5d868b4a6add', 'normal', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now(), now(), false),

-- Globais
('💧 Hidratacao Vocal', 'Lembre-se: beba 2 a 3 litros de agua por dia. A hidratacao e essencial para a saude das pregas vocais. Evite cafeina e alcool antes de cantar.', 'global', null, 'low', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '1 day', null, false),

('🎯 Dica da Semana: Consistencia > Intensidade', 'E melhor praticar 15 minutos todos os dias do que 2 horas uma vez por semana. A memoria muscular vocal se constroi com repeticao diaria.', 'global', null, 'low', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '2 days', null, false),

('📅 Aquecimento Diario', 'Nao pule o aquecimento! O exercicio "Aquecimento Completo (15 min)" esta disponivel para todos. Faca antes de qualquer estudo.', 'global', null, 'normal', '5f9f8c82-c27b-412e-bb7f-963cfe94e8bb', now() + interval '3 days', null, false);

-- ============================================================
-- PERMISSOES (garantir grants corretos)
-- ============================================================

GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;

-- ============================================================
-- INSTRUCOES FINAIS
-- ============================================================
/*
APOS RODAR ESTE SEED:

1. CRIE OS USUARIOS NO SUPABASE AUTH:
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
   - Admin ve /admin/dashboard, /admin/students, /admin/exercises
   - Aluna ve /dashboard com exercicios atribuidos
   - ExercisePlayer abre com video/audio/PDFs
   - Upload de materiais funciona (R2)

4. STRIPE (opcional, depois):
   - Configure STRIPE_* secrets
   - Crie Price ID mensal no Stripe Dashboard
   - Configure webhook: https://meucanto-web.pages.dev/api/stripe/webhook
*/