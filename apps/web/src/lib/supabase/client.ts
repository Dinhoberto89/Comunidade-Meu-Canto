/* ============================================================
   SUPABASE CLIENT - Cloudflare Pages Functions compatible
   ============================================================ */

import { createClient } from '@supabase/supabase-js';

/* ---- PUBLIC CONFIG (hardcoded - these are public anyway) ---- */
const PUBLIC_SUPABASE_URL = 'https://lmirwydgbqbjeengxsoi.supabase.co';
const PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxtaXJ3eWRnYnFiamVlbmd4c29pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODE1NTAsImV4cCI6MjExMjg1NzU1MH0.GeuQ2GPExWg3qTUo-eXwXeEmRIFWuB6CbAo8GahE2QQ';

/* ---- SERVICE ROLE KEY (fallback for Cloudflare Pages Functions runtime) ---- */
/* 
   WARNING: In production, use Cloudflare Pages secrets via dashboard.
   This fallback is ONLY for development when runtime env vars are not injected.
*/
const SERVICE_ROLE_KEY_FALLBACK = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxtaXJ3eWRnYnFiamVlbmd4c29pIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NzI4MTU1MCwiZXhwIjoyMTEyODU3NTUwfQ.p-tUSrkX-NGnEpuSsik2QsU9edOLvH0xn61nPBlEXbI';

/* ---- RUNTIME ENV HELPER ---- */
export const getServerEnv = (env: any) => ({
  serviceKey: env?.SUPABASE_SERVICE_ROLE_KEY || SERVICE_ROLE_KEY_FALLBACK,
});

/* ---- PUBLIC CLIENT (browser & server anon) ---- */
export const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

/* ---- SERVER-SIDE CLIENT (uses service role key from runtime env or fallback) ---- */
export const createServerClient = (env?: any) => {
  const serverEnv = env ? { SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY } : {};
  const serviceRoleKey = getServerEnv(serverEnv).serviceKey;
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY not set in runtime env or fallback');
  }
  return createClient(PUBLIC_SUPABASE_URL, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

/* ---- ANON SERVER CLIENT (for server-side reads with anon key) ---- */
export const createAnonServerClient = () => {
  return createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

/* ---- TYPE HELPERS ---- */
export type SupabaseClient = typeof supabase;