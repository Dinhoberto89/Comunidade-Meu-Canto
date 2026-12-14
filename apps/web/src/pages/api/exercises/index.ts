/* ============================================================
   EXERCISES API
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '@meucanto/lib/supabase/client';

/* ---- GET EXERCISES (with filters) ---- */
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
    const search = url.searchParams.get('search') || '';
    const category = url.searchParams.get('category');
    const level = url.searchParams.get('level');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const offset = parseInt(url.searchParams.get('offset') || '0');
    const isAdmin = profile?.role === 'admin';

    let query = supabase
      .from('exercises')
      .select(`
        *,
        materials:exercise_materials (id, name, file_url, file_size_bytes, mime_type, sort_order),
        assignments:exercise_assignments (student_id, assigned_at, due_date, is_completed)
      `, { count: 'exact' })
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (level) {
      query = query.eq('level', level);
    }

    // If student, only show assigned exercises
    if (!isAdmin) {
      query = query.in('id', supabase
        .from('exercise_assignments')
        .select('exercise_id')
        .eq('student_id', user.id)
      );
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return new Response(JSON.stringify({
      exercises: data,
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
    console.error('Get exercises error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch exercises' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- CREATE EXERCISE (admin only) ---- */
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
    const {
      title,
      category,
      level = 'Iniciante',
      description,
      reps = 8,
      duration_minutes = 10,
      video_url,
      video_provider,
      audio_url,
      tags = [],
      materials = [],
    } = body;

    if (!title || !description || !category) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create exercise
    const { data: exercise, error: exerciseError } = await supabase
      .from('exercises')
      .insert({
        title,
        category,
        level,
        description,
        reps,
        duration_minutes,
        video_url,
        video_provider,
        audio_url,
        tags,
        created_by: user.id,
        published_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (exerciseError) throw exerciseError;

    // Create materials
    if (materials.length > 0) {
      const materialsData = materials.map((m: any, i: number) => ({
        exercise_id: exercise.id,
        name: m.name,
        file_url: m.url || m.file_url,
        file_size_bytes: m.size || m.file_size_bytes,
        mime_type: m.type || m.mime_type,
        sort_order: i,
      }));

      const { error: materialsError } = await supabase
        .from('exercise_materials')
        .insert(materialsData);

      if (materialsError) throw materialsError;
    }

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'exercise_created',
      resource_type: 'exercise',
      resource_id: exercise.id,
      new_data: { title, category, level },
    });

    return new Response(JSON.stringify({ exercise }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Create exercise error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create exercise' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};