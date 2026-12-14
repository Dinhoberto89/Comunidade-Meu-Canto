/* ============================================================
   SUPABASE CLIENT
   ============================================================ */

import { createClient } from '@supabase/supabase-js';

// Fallback seguro para build/CI sem variáveis configuradas.
// Em produção (Cloudflare Pages) as variáveis reais são injetadas.
const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY || 'public-anon-key-placeholder';

if (!import.meta.env.PUBLIC_SUPABASE_URL || !import.meta.env.PUBLIC_SUPABASE_ANON_KEY) {
  console.warn('⚠️ Supabase environment variables not set. Auth and database will not work.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

/* ---- SERVER-SIDE CLIENT (for API routes) ---- */
export const createServerClient = () => {
  const serviceRoleKey = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY not set');
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

/* ---- TYPE HELPERS ---- */
export type SupabaseClient = typeof supabase;
