/* ============================================================
   SINGLE EXERCISE API
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '@meucanto/lib/supabase/client';
import { createPresignedDownloadUrl } from '@meucanto/lib/cloudflare/r2';

/* ---- GET EXERCISE ---- */
export const GET: APIRoute = async ({ params, locals }) => {
  const user = locals.user;
  const profile = locals.profile;
  const id = params.id;

  if (!user || !id) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const isAdmin = profile?.role === 'admin';

    let query = supabase
      .from('exercises')
      .select(`
        *,
        materials:exercise_materials (id, name, file_url, file_size_bytes, mime_type, sort_order),
        assignments:exercise_assignments (student_id, assigned_at, due_date, is_completed)
      `)
      .eq('id', id);

    if (!isAdmin) {
      query = query.eq('is_active', true);
    }

    const { data: exercise, error } = await query.single();

    if (error || !exercise) {
      return new Response(JSON.stringify({ error: 'Exercise not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // If student, verify assignment
    if (!isAdmin) {
      const { data: assignment } = await supabase
        .from('exercise_assignments')
        .select('assigned_at, due_date, is_completed')
        .eq('exercise_id', id)
        .eq('student_id', user.id)
        .single();

      if (!assignment) {
        return new Response(JSON.stringify({ error: 'Not assigned to you' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Add assignment info to exercise
      (exercise as any).my_assignment = assignment;
    }

    // Generate signed URLs for materials (R2)
    if (exercise.materials && exercise.materials.length > 0) {
      exercise.materials = await Promise.all(
        exercise.materials.map(async (m: any) => {
          try {
            const urlObj = new URL(m.file_url);
            const key = urlObj.pathname.split('/').slice(1).join('/');
            const signedUrl = await createPresignedDownloadUrl(key, {
              expiresIn: 3600,
              fileName: m.name,
            });
            return { ...m, signed_url: signedUrl };
          } catch {
            return m;
          }
        })
      );
    }

    // If video requires signed URL, generate it
    if (exercise.video_url && exercise.video_provider === 'cloudflare_stream') {
      // TODO: Generate signed URL from Cloudflare Stream
      // For now, return the base URL
    }

    return new Response(JSON.stringify({ exercise }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Get exercise error:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch exercise' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- UPDATE EXERCISE (admin only) ---- */
export const PATCH: APIRoute = async ({ params, request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;
  const id = params.id;

  if (!user || profile?.role !== 'admin' || !id) {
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
      level,
      description,
      reps,
      duration_minutes,
      video_url,
      video_provider,
      audio_url,
      tags,
      is_active,
      materials,
    } = body;

    // Update exercise
    const { data: exercise, error } = await supabase
      .from('exercises')
      .update({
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
        is_active,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Update materials if provided
    if (materials) {
      // Delete existing materials
      await supabase.from('exercise_materials').delete().eq('exercise_id', id);

      // Insert new materials
      if (materials.length > 0) {
        const materialsData = materials.map((m: any, i: number) => ({
          exercise_id: id,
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
    }

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'exercise_updated',
      resource_type: 'exercise',
      resource_id: id,
      new_data: body,
    });

    return new Response(JSON.stringify({ exercise }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Update exercise error:', error);
    return new Response(JSON.stringify({ error: 'Failed to update exercise' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- DELETE EXERCISE (admin only) ---- */
export const DELETE: APIRoute = async ({ params, locals }) => {
  const user = locals.user;
  const profile = locals.profile;
  const id = params.id;

  if (!user || profile?.role !== 'admin' || !id) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Soft delete - just mark as inactive
    const { error } = await supabase
      .from('exercises')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    // Log audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'exercise_deleted',
      resource_type: 'exercise',
      resource_id: id,
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delete exercise error:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete exercise' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};