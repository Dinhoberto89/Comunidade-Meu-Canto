/* ============================================================
   LOGIN API ENDPOINT - Production ready
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase, createServerClient } from '../../../lib/supabase/client';

export const POST: APIRoute = async ({ request, cookies, runtime }) => {
  try {
    // Use FormData (Cloudflare doesn't corrupt FormData like JSON)
    const formData = await request.formData();
    const email = formData.get('email')?.toString().trim() || '';
    const password = formData.get('password')?.toString() || '';

    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email e senha são obrigatórios' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Authenticate with Supabase
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!data.session) {
      return new Response(JSON.stringify({ error: 'Falha ao criar sessão' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Set secure cookies
    cookies.set('sb-access-token', data.session.access_token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    cookies.set('sb-refresh-token', data.session.refresh_token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    });

    // Get user profile to check role (use service role client to bypass RLS)
    const supabaseAdmin = createServerClient(runtime?.env);
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    const redirectUrl = profile?.role === 'admin' ? '/admin/dashboard' : '/dashboard';

    return new Response(JSON.stringify({
      success: true,
      redirectUrl,
      user: {
        id: data.user.id,
        email: data.user.email,
        role: profile?.role || 'student',
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Login error:', error);
    return new Response(JSON.stringify({ error: 'Erro interno do servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};