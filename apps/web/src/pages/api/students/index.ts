/* ============================================================
   STUDENTS API (Admin)
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';

/* ---- GET STUDENTS ---- */
export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user || profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const status = url.searchParams.get('status');
    const search = url.searchParams.get('search');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = supabase
      .from('students')
      .select(`
        *,
        profile:profiles!students_profile_id_fkey (full_name, avatar_url, email),
        subscription:subscriptions (status, current_period_end, stripe_subscription_id),
        assignments:exercise_assignments (id, exercise_id, is_completed)
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    if (search) {
      query = query.or(`profile.full_name.ilike.%${search}%,profile.email.ilike.%${search}%`);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    // Transform data for easier frontend consumption
    const students = (data || []).map(s => ({
      id: s.id,
      name: s.profile?.full_name || 'Sem nome',
      email: s.profile?.email || '',
      avatar_url: s.profile?.avatar_url,
      status: s.status,
      created_at: s.created_at,
      approved_at: s.approved_at,
      subscription_status: s.subscription?.status,
      subscription_end: s.subscription?.current_period_end,
      exercises_count: s.assignments?.length || 0,
      completed_count: s.assignments?.filter(a => a.is_completed).length || 0,
    }));

    return new Response(JSON.stringify({
      students,
      pagination: {
        total: count || 0,
        limit,
        offset,
        hasMore: (count || 0) > offset + limit,
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get students error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch students' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- UPDATE STUDENT STATUS (admin) ---- */
export const PATCH: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user || profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { student_id, status, teacher_notes } = body;

    if (!student_id || !status) {
      return new Response(JSON.stringify({ error: 'Missing student_id or status' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const validStatuses = ['pending', 'active', 'suspended', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return new Response(JSON.stringify({ error: 'Invalid status' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const updates: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (teacher_notes !== undefined) {
      updates.teacher_notes = teacher_notes;
    }

    if (status === 'active') {
      updates.approved_at = new Date().toISOString();
      updates.approved_by = user.id;
    }

    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', student_id)
      .select()
      .single();

    if (error) throw error;

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'student_status_updated',
      resource_type: 'student',
      resource_id: student_id,
      new_data: { status, teacher_notes },
    });

    // Create reminder for student if activated
    if (status === 'active') {
      await supabase.from('reminders').insert({
        title: 'Acesso liberado!',
        message: 'Seu cadastro foi aprovado. Bem-vindo à Comunidade Meu Canto!',
        type: 'individual',
        target_student_id: student_id,
        created_by: user.id,
        metadata: {
          action_url: '/dashboard',
          action_label: 'Acessar plataforma',
        },
      });
    }

    return new Response(JSON.stringify({ student: data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Update student error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update student' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- DELETE STUDENT (admin) ---- */
export const DELETE: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user || profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { student_id } = body;

    if (!student_id) {
      return new Response(JSON.stringify({ error: 'Missing student_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Delete assignments first (cascade should handle this, but explicit is safer)
    await supabase.from('exercise_assignments').delete().eq('student_id', student_id);
    await supabase.from('practice_logs').delete().eq('student_id', student_id);
    await supabase.from('reminders').delete().eq('target_student_id', student_id);
    await supabase.from('subscriptions').delete().eq('student_id', student_id);
    await supabase.from('students').delete().eq('id', student_id);
    await supabase.from('profiles').delete().eq('id', student_id);

    // Note: auth.users deletion requires admin API
    // In production, use supabase.auth.admin.deleteUser(student_id)

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'student_deleted',
      resource_type: 'student',
      resource_id: student_id,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delete student error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete student' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};