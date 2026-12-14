/* ============================================================
   ASSIGNMENTS API
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';

/* ---- GET ASSIGNMENTS ---- */
export const GET: APIRoute = async ({ url, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const isAdmin = profile?.role === 'admin';
    const studentId = url.searchParams.get('student_id');
    const exerciseId = url.searchParams.get('exercise_id');

    let query = supabase
      .from('exercise_assignments')
      .select(`
        *,
        exercise:exercises (id, title, category, level, reps, duration_minutes, video_url, audio_url),
        student:profiles!exercise_assignments_student_id_fkey (id, full_name, email)
      `)
      .order('assigned_at', { ascending: false });

    if (isAdmin) {
      if (studentId) query = query.eq('student_id', studentId);
      if (exerciseId) query = query.eq('exercise_id', exerciseId);
    } else {
      // Students can only see their own assignments
      query = query.eq('student_id', user.id);
    }

    const { data, error } = await query;

    if (error) throw error;

    return new Response(JSON.stringify({ assignments: data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch assignments' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- CREATE ASSIGNMENTS (admin only) ---- */
export const POST: APIRoute = async ({ request, locals }) => {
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
    const { student_ids, exercise_ids, due_date } = body;

    if (!student_ids?.length || !exercise_ids?.length) {
      return new Response(JSON.stringify({ error: 'Missing student_ids or exercise_ids' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create all assignment combinations
    const assignments = student_ids.flatMap((student_id: string) =>
      exercise_ids.map((exercise_id: string) => ({
        student_id,
        exercise_id,
        assigned_by: user.id,
        due_date: due_date || null,
      }))
    );

    // Use upsert to handle duplicates (unique constraint on student_id, exercise_id)
    const { data, error } = await supabase
      .from('exercise_assignments')
      .upsert(assignments, { onConflict: 'student_id,exercise_id' })
      .select();

    if (error) throw error;

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'assignments_created',
      resource_type: 'assignment',
      new_data: { student_ids, exercise_ids, count: assignments.length },
    });

    // Create reminders for assigned students
    const exerciseTitles = await Promise.all(
      exercise_ids.map(async (exercise_id: string) => {
        const { data: ex } = await supabase
          .from('exercises')
          .select('title')
          .eq('id', exercise_id)
          .single();
        return ex?.title;
      })
    );

    const reminders = student_ids.flatMap((student_id: string) =>
      exercise_ids.map((exercise_id: string, idx: number) => ({
        title: 'Novo exercício atribuído',
        message: `O exercício "${exerciseTitles[idx]}" foi atribuído a você.`,
        type: 'individual',
        target_student_id: student_id,
        created_by: user.id,
        metadata: {
          action_url: `/dashboard/exercises/${exercise_id}`,
          action_label: 'Ver exercício',
          exercise_id,
        },
      }))
    );

    if (reminders.length > 0) {
      await supabase.from('reminders').insert(reminders);
    }

    return new Response(JSON.stringify({ assignments: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Create assignments error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create assignments' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- DELETE ASSIGNMENT (admin only) ---- */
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
    const { student_id, exercise_id } = body;

    if (!student_id || !exercise_id) {
      return new Response(JSON.stringify({ error: 'Missing student_id or exercise_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { error } = await supabase
      .from('exercise_assignments')
      .delete()
      .eq('student_id', student_id)
      .eq('exercise_id', exercise_id);

    if (error) throw error;

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'assignment_deleted',
      resource_type: 'assignment',
      new_data: { student_id, exercise_id },
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delete assignment error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete assignment' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};