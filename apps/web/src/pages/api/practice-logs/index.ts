/* ============================================================
   PRACTICE LOGS API
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase/client';

/* ---- GET PRACTICE LOGS ---- */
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
    const exerciseId = url.searchParams.get('exercise_id');
    const studentId = url.searchParams.get('student_id');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');
    const startDate = url.searchParams.get('start_date');
    const endDate = url.searchParams.get('end_date');

    let query = supabase
      .from('practice_logs')
      .select(`
        *,
        exercise:exercises (id, title, category, level),
        student:profiles!practice_logs_student_id_fkey (id, full_name, email)
      `, { count: 'exact' })
      .order('started_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (isAdmin) {
      if (studentId) query = query.eq('student_id', studentId);
    } else {
      query = query.eq('student_id', user.id);
    }

    if (exerciseId) {
      query = query.eq('exercise_id', exerciseId);
    }

    if (startDate) {
      query = query.gte('started_at', startDate);
    }

    if (endDate) {
      query = query.lte('started_at', endDate);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return new Response(JSON.stringify({
      logs: data,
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
    console.error('Get practice logs error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch practice logs' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- CREATE PRACTICE LOG ---- */
export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const {
      exercise_id,
      assignment_id,
      duration_seconds,
      reps_completed,
      video_watched_seconds,
      audio_played_seconds,
      notes,
      rating,
    } = body;

    if (!exercise_id) {
      return new Response(JSON.stringify({ error: 'Missing exercise_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Verify assignment exists
    const { data: assignment } = await supabase
      .from('exercise_assignments')
      .select('id')
      .eq('student_id', user.id)
      .eq('exercise_id', exercise_id)
      .single();

    if (!assignment) {
      return new Response(JSON.stringify({ error: 'Exercise not assigned to you' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data, error } = await supabase
      .from('practice_logs')
      .insert({
        student_id: user.id,
        exercise_id,
        assignment_id: assignment_id || assignment.id,
        duration_seconds,
        reps_completed,
        video_watched_seconds,
        audio_played_seconds,
        notes,
        rating,
      })
      .select()
      .single();

    if (error) throw error;

    // Update assignment completion if all reps done
    if (reps_completed) {
      const { data: exercise } = await supabase
        .from('exercises')
        .select('reps')
        .eq('id', exercise_id)
        .single();

      if (exercise && reps_completed >= exercise.reps) {
        await supabase
          .from('exercise_assignments')
          .update({ is_completed: true, completed_at: new Date().toISOString() })
          .eq('id', assignment.id);
      }
    }

    return new Response(JSON.stringify({ log: data }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Create practice log error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create practice log' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- GET PROGRESS SUMMARY ---- */
export const PUT: APIRoute = async ({ url, locals }) => {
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
    const targetStudentId = isAdmin ? url.searchParams.get('student_id') : user.id;

    if (!targetStudentId) {
      return new Response(JSON.stringify({ error: 'Missing student_id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get assigned exercises
    const { data: assignments } = await supabase
      .from('exercise_assignments')
      .select(`
        id,
        exercise_id,
        assigned_at,
        due_date,
        is_completed,
        completed_at,
        exercise:exercises (id, title, category, level, reps, duration_minutes)
      `)
      .eq('student_id', targetStudentId);

    // Get practice logs
    const { data: logs } = await supabase
      .from('practice_logs')
      .select('*')
      .eq('student_id', targetStudentId);

    // Calculate stats
    const totalExercises = assignments?.length || 0;
    const completedExercises = assignments?.filter(a => a.is_completed).length || 0;
    const totalPracticeMinutes = Math.round(
      (logs?.reduce((sum, l) => sum + (l.duration_seconds || 0), 0) || 0) / 60
    );
    const totalReps = logs?.reduce((sum, l) => sum + (l.reps_completed || 0), 0) || 0;
    const avgRating = logs && logs.length > 0
      ? logs.reduce((sum, l) => sum + (l.rating || 0), 0) / logs.filter(l => l.rating).length
      : 0;

    // Calculate streak (simplified - consecutive days with practice)
    let streakDays = 0;
    if (logs && logs.length > 0) {
      const practiceDates = [...new Set(logs.map(l => l.started_at.split('T')[0]))].sort().reverse();
      const today = new Date().toISOString().split('T')[0];
      let checkDate = today;

      for (const date of practiceDates) {
        if (date === checkDate || date === new Date(Date.parse(checkDate) - 86400000).toISOString().split('T')[0]) {
          streakDays++;
          checkDate = new Date(Date.parse(date) - 86400000).toISOString().split('T')[0];
        } else {
          break;
        }
      }
    }

    // Progress by category
    const categoryProgress: Record<string, { total: number; completed: number; minutes: number }> = {};
    assignments?.forEach(a => {
      const cat = a.exercise?.category || 'Outros';
      if (!categoryProgress[cat]) categoryProgress[cat] = { total: 0, completed: 0, minutes: 0 };
      categoryProgress[cat].total++;
      if (a.is_completed) categoryProgress[cat].completed++;
    });

    logs?.forEach(l => {
      const assignment = assignments?.find(a => a.exercise_id === l.exercise_id);
      const cat = assignment?.exercise?.category || 'Outros';
      if (categoryProgress[cat]) {
        categoryProgress[cat].minutes += Math.round((l.duration_seconds || 0) / 60);
      }
    });

    return new Response(JSON.stringify({
      summary: {
        total_exercises: totalExercises,
        completed_exercises: completedExercises,
        completion_rate: totalExercises > 0 ? (completedExercises / totalExercises) * 100 : 0,
        total_practice_minutes: totalPracticeMinutes,
        total_reps: totalReps,
        average_rating: Math.round(avgRating * 10) / 10,
        streak_days: streakDays,
        category_progress: categoryProgress,
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get progress summary error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch progress' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};