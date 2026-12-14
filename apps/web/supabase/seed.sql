-- ============================================================
-- DEVELOPMENT SEED DATA
-- Run with: supabase db seed
-- ============================================================

-- Clean existing data (for development only)
TRUNCATE TABLE audit_logs, stripe_webhook_events, subscriptions, reminders, practice_logs, exercise_assignments, exercise_materials, exercises, students, profiles RESTART IDENTITY CASCADE;

-- ============================================================
-- ADMIN USER (create via Supabase Auth first, then run this)
-- ============================================================
-- INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
-- VALUES ('00000000-0000-0000-0000-000000000001', 'admin@meucanto.com.br', crypt('senha123', gen_salt('bf')), now(), now(), now());

-- INSERT INTO profiles (id, role, full_name, avatar_url)
-- VALUES ('00000000-0000-0000-0000-000000000001', 'admin', 'Dinho Berto', null);

-- ============================================================
-- TEST STUDENTS (create via Supabase Auth first)
-- ============================================================
-- Student 1: Ana Costa
-- INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
-- VALUES ('11111111-1111-1111-1111-111111111111', 'ana@email.com', crypt('senha123', gen_salt('bf')), now(), now(), now());

-- INSERT INTO profiles (id, role, full_name, avatar_url)
-- VALUES ('11111111-1111-1111-1111-111111111111', 'student', 'Ana Costa', null);

-- INSERT INTO students (id, profile_id, status, goals, preferred_schedule, approved_at, approved_by)
-- VALUES ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'active', '["Melhorar afinação", "Aumentar extensão"]', '{"days": ["mon", "wed", "fri"], "time": "19:00"}', now(), '00000000-0000-0000-0000-000000000001');

-- Student 2: Pedro Santos
-- INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
-- VALUES ('22222222-2222-2222-2222-222222222222', 'pedro@email.com', crypt('senha123', gen_salt('bf')), now(), now(), now());

-- INSERT INTO profiles (id, role, full_name, avatar_url)
-- VALUES ('22222222-2222-2222-2222-222222222222', 'student', 'Pedro Santos', null);

-- INSERT INTO students (id, profile_id, status, goals, preferred_schedule, approved_at, approved_by)
-- VALUES ('22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', 'active', '["Técnica de respiração", "Interpretação"]', '{"days": ["tue", "thu"], "time": "20:00"}', now(), '00000000-0000-0000-0000-000000000001');

-- Student 3: Maria Andrade (pending)
-- INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
-- VALUES ('33333333-3333-3333-3333-333333333333', 'maria@email.com', crypt('senha123', gen_salt('bf')), now(), now(), now());

-- INSERT INTO profiles (id, role, full_name, avatar_url)
-- VALUES ('33333333-3333-3333-3333-333333333333', 'student', 'Maria Andrade', null);

-- INSERT INTO students (id, profile_id, status, goals)
-- VALUES ('33333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'pending', '["Iniciante total"]');

-- ============================================================
-- EXERCISES
-- ============================================================

INSERT INTO exercises (id, title, category, level, description, reps, duration_minutes, video_url, video_provider, audio_url, tags, created_by, published_at) VALUES
-- Respiração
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
  'https://example.com/audio/respiracao.mp3',
  ARRAY['fundamental', 'base', 'apoio'],
  '00000000-0000-0000-0000-000000000001',
  now()
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
  'Respiração Costal',
  'Respiração',
  'Iniciante',
  'Desenvolve a expansão lateral das costelas para maior capacidade pulmonar.

Função: complementar a respiração diafragmática, trabalhar músculos intercostais.',
  6, 8,
  null, null, null,
  ARRAY['intercostal', 'expansão'],
  '00000000-0000-0000-0000-000000000001',
  now()
),

-- Vocalizes
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  'Vocalizes Ascendentes',
  'Vocalizes',
  'Intermediário',
  'Amplie sua extensão vocal com segurança entre os registros.

Função: transição suave entre peito e cabeça, equalização de registros.

Sequência: Dó-Ré-Mi-Fá-Sol-Fá-Mi-Ré-Dó (subindo meio tom a cada repetição)',
  6, 15,
  'https://videodelivery.net/example3/manifest/video.m3u8',
  'cloudflare_stream',
  'https://example.com/audio/vocalizes_ascendentes.mp3',
  ARRAY['registro', 'transição', 'extensão'],
  '00000000-0000-0000-0000-000000000001',
  now()
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
  'Vocalizes Descendentes',
  'Vocalizes',
  'Intermediário',
  'Trabalhe a descida controlada mantendo a ressonância.

Função: estabilidade no registro grave, controle de apoio.',
  6, 12,
  null, null,
  'https://example.com/audio/vocalizes_descendentes.mp3',
  ARRAY['grave', 'controle'],
  '00000000-0000-0000-0000-000000000001',
  now()
),

-- Afinação
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5',
  'Afinação e Ressonância',
  'Afinação',
  'Iniciante',
  'Perceba, ajuste e explore os ressonadores naturais da voz.

Função: treinar o ouvido harmônico, desenvolver percepção de afinação.

Exercícios:
1. Uníssono com piano/teclado
2. Intervalos: 2ª menor, 2ª maior, 3ª menor, 3ª maior, 4ª justa, 5ª justa
3. Acordes maiores e menores',
  10, 12,
  'https://videodelivery.net/example5/manifest/video.m3u8',
  'cloudflare_stream',
  'https://example.com/audio/afinacao.mp3',
  ARRAY['ouvido', 'intervalos', 'harmonia'],
  '00000000-0000-0000-0000-000000000001',
  now()
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6',
  'Escalas Maiores e Menores',
  'Afinação',
  'Intermediário',
  'Pratique escalas completas em diferentes tonalidades.

Função: agilidade, afinação precisa, conhecimento tonal.',
  8, 15,
  null, null,
  'https://example.com/audio/escalas.mp3',
  ARRAY['escalas', 'tonalidades', 'agilidade'],
  '00000000-0000-0000-0000-000000000001',
  now()
),

-- Ressonância
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7',
  'Ressonância de Máscara',
  'Ressonância',
  'Intermediário',
  'Direcione o som para a "máscara" facial (região dos seios nasais).

Função: projeção, brilho vocal, economia de esforço.

Vogais: "Mi", "Ne", "Ni" - mantenha a sensação de vibração no nariz/lábios.',
  8, 10,
  null, null,
  'https://example.com/audio/mascara.mp3',
  ARRAY['máscara', 'projeção', 'brilho'],
  '00000000-0000-0000-0000-000000000001',
  now()
),

-- Apoio
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa8',
  'Apoio com "S" Contínuo',
  'Apoio',
  'Iniciante',
  'Mantenha um "S" contínuo e estável pelo maior tempo possível.

Função: controle do fluxo de ar, estabilidade do apoio, resistência.

Meta: 20-30 segundos inicial, progredindo para 45-60 segundos.',
  5, 8,
  null, null,
  'https://example.com/audio/apoio_s.mp3',
  ARRAY['fluxo', 'estabilidade', 'resistência'],
  '00000000-0000-0000-0000-000000000001',
  now()
),

-- Interpretação
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9',
  'Dinâmica e Expressão',
  'Interpretação',
  'Avançado',
  'Trabalhe crescendo, decrescendo, pianissimo, fortissimo em uma frase musical.

Função: expressividade, controle dinâmico, musicalidade.

Escolha uma frase de 4 compassos e cante:
pp → p → mf → f → ff → f → mf → p → pp',
  4, 15,
  null, null,
  'https://example.com/audio/dinamica.mp3',
  ARRAY['expressão', 'dinâmica', 'musicalidade'],
  '00000000-0000-0000-0000-000000000001',
  now()
),

-- Aquecimento
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0',
  'Aquecimento Completo (15 min)',
  'Aquecimento',
  'Iniciante',
  'Sequência completa para preparar a voz antes de cantar.

Estrutura:
1. Alongamento corporal (2 min)
2. Respiração diafragmática (3 min)
3. Vocalizes suaves: "M", "N", "Ng" (3 min)
4. Sirenes suaves (2 min)
5. Vogais abertas em escala (3 min)
6. Articulação: "P-T-K", "B-D-G" (2 min)',
  1, 15,
  'https://videodelivery.net/example10/manifest/video.m3u8',
  'cloudflare_stream',
  'https://example.com/audio/aquecimento.mp3',
  ARRAY['rotina', 'preparação', 'diário'],
  '00000000-0000-0000-0000-000000000001',
  now()
);

-- ============================================================
-- EXERCISE MATERIALS (PDFs)
-- ============================================================

INSERT INTO exercise_materials (exercise_id, name, file_url, file_size_bytes, mime_type, sort_order) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Guia de Respiração Diafragmática', 'https://example.com/pdf/respiracao_diafragmatica.pdf', 245760, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Ficha de Prática Diária', 'https://example.com/pdf/ficha_pratica.pdf', 102400, 'application/pdf', 2),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'Partitura - Vocalizes Ascendentes', 'https://example.com/pdf/vocalizes_ascendentes.pdf', 180224, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'Tabela de Intervalos', 'https://example.com/pdf/intervalos.pdf', 153600, 'application/pdf', 1),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'Exercícios de Ditado Melódico', 'https://example.com/pdf/ditado_melodico.pdf', 215040, 'application/pdf', 2),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0', 'Checklist de Aquecimento', 'https://example.com/pdf/checklist_aquecimento.pdf', 81920, 'application/pdf', 1);

-- ============================================================
-- EXERCISE ASSIGNMENTS
-- ============================================================

-- Ana (active) gets all beginner + intermediate exercises
INSERT INTO exercise_assignments (student_id, exercise_id, assigned_by, due_date) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '00000000-0000-0000-0000-000000000001', now() + interval '7 days'),
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '00000000-0000-0000-0000-000000000001', now() + interval '14 days'),
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', '00000000-0000-0000-0000-000000000001', now() + interval '14 days'),
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa7', '00000000-0000-0000-0000-000000000001', now() + interval '21 days'),
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaab0', '00000000-0000-0000-0000-000000000001', now() + interval '1 day');

-- Pedro (active) gets intermediate + advanced
INSERT INTO exercise_assignments (student_id, exercise_id, assigned_by, due_date) VALUES
('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '00000000-0000-0000-0000-000000000001', now() + interval '7 days'),
('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', '00000000-0000-0000-0000-000000000001', now() + interval '7 days'),
('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa6', '00000000-0000-0000-0000-000000000001', now() + interval '14 days'),
('22222222-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa9', '00000000-0000-0000-0000-000000000001', now() + interval '21 days');

-- ============================================================
-- PRACTICE LOGS (sample)
-- ============================================================

INSERT INTO practice_logs (student_id, exercise_id, assignment_id, started_at, ended_at, duration_seconds, reps_completed, video_watched_seconds, audio_played_seconds, notes, rating) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  (SELECT id FROM exercise_assignments WHERE student_id = '11111111-1111-1111-1111-111111111111' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  now() - interval '2 days', now() - interval '2 days' + interval '12 minutes', 720, 8, 600, 720, 'Boa sensação de expansão abdominal', 5),
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
  (SELECT id FROM exercise_assignments WHERE student_id = '11111111-1111-1111-1111-111111111111' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1'),
  now() - interval '1 day', now() - interval '1 day' + interval '10 minutes', 600, 8, 500, 600, 'Mais fácil hoje', 4),
('11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
  (SELECT id FROM exercise_assignments WHERE student_id = '11111111-1111-1111-1111-111111111111' AND exercise_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3'),
  now() - interval '3 hours', now() - interval '3 hours' + interval '18 minutes', 1080, 6, 900, 1080, 'Transição ainda instável no Fá#', 3);

-- ============================================================
-- REMINDERS
-- ============================================================

INSERT INTO reminders (title, message, type, target_student_id, priority, created_by, scheduled_for) VALUES
('Bem-vindo à Comunidade!', 'Seu acesso foi liberado. Comece pelo aquecimento diário!', 'individual', '11111111-1111-1111-1111-111111111111', 'normal', '00000000-0000-0000-0000-000000000001', now()),
('Novo exercício atribuído', 'O exercício "Vocalizes Ascendentes" foi adicionado aos seus estudos.', 'individual', '11111111-1111-1111-1111-111111111111', 'normal', '00000000-0000-0000-0000-000000000001', now()),
('Lembrete de prática', 'Não esqueça seu aquecimento de 15 min antes de cantar!', 'global', null, 'low', '00000000-0000-0000-0000-000000000001', now() + interval '1 day'),
('Dica da semana', 'Mantenha a hidratação: beba 2L de água por dia para melhor saúde vocal.', 'global', null, 'low', '00000000-0000-0000-0000-000000000001', now() + interval '2 days');

-- ============================================================
-- SUBSCRIPTIONS (sample - would be created by Stripe webhook)
-- ============================================================

-- INSERT INTO subscriptions (student_id, stripe_customer_id, stripe_subscription_id, stripe_price_id, status, current_period_start, current_period_end)
-- VALUES
-- ('11111111-1111-1111-1111-111111111111', 'cus_example1', 'sub_example1', 'price_monthly', 'active', now() - interval '15 days', now() + interval '15 days'),
-- ('22222222-2222-2222-2222-222222222222', 'cus_example2', 'sub_example2', 'price_monthly', 'trialing', now() - interval '3 days', now() + interval '4 days');

-- ============================================================
-- GRANT PERMISSIONS (for Supabase Auth)
-- ============================================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- Grant all on tables
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

-- Grant sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO postgres, authenticated, service_role;