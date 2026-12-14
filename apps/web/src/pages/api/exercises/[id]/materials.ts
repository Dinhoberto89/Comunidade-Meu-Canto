/* ============================================================
   EXERCISE MATERIALS API
   Confirm upload, list, delete materials
   ============================================================ */

import type { APIRoute } from 'astro';
import { supabase } from '@meucanto/lib/supabase/client';
import { createServerClient } from '@meucanto/lib/supabase/client';
import { deleteObject } from '@meucanto/lib/cloudflare/r2';

/* ---- CONFIRM MATERIAL UPLOAD (after browser uploads to R2) ---- */
export const POST: APIRoute = async ({ params, request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;
  const exerciseId = params.id;

  if (!user || !exerciseId) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const isAdmin = profile?.role === 'admin';

    // Verify permission
    let canManage = false;
    if (isAdmin) {
      canManage = true;
    } else {
      const { data: assignment } = await supabase
        .from('exercise_assignments')
        .select('id')
        .eq('student_id', user.id)
        .eq('exercise_id', exerciseId)
        .single();
      if (assignment) canManage = true;
    }

    if (!canManage) {
      return new Response(JSON.stringify({ error: 'Sem permissão' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const body = await request.json();
    const { materials } = body; // array of { name, key, size, type }

    if (!materials || !Array.isArray(materials) || materials.length === 0) {
      return new Response(JSON.stringify({ error: 'Materials array obrigatório' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createServerClient();

    // Build public URL from key
    const R2_PUBLIC_URL = import.meta.env.R2_PUBLIC_URL;
    const baseUrl = R2_PUBLIC_URL || `https://${import.meta.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${import.meta.env.R2_BUCKET_NAME}`;

    const materialsData = materials.map((m: any, i: number) => ({
      exercise_id: exerciseId,
      name: m.name,
      file_url: `${baseUrl.replace(/\/$/, '')}/${m.key}`,
      file_size_bytes: m.size,
      mime_type: m.type,
      sort_order: m.sort_order ?? i,
    }));

    const { data: created, error } = await adminClient
      .from('exercise_materials')
      .insert(materialsData)
      .select();

    if (error) throw error;

    // Log audit
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'materials_uploaded',
      resource_type: 'exercise',
      resource_id: exerciseId,
      new_data: { count: materials.length, materials: materials.map(m => m.name) },
    });

    return new Response(JSON.stringify({ materials: created }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Confirm materials error:', error);
    return new Response(JSON.stringify({ error: 'Failed to confirm materials' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

/* ---- DELETE MATERIAL (admin only) ---- */
export const DELETE: APIRoute = async ({ params, request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;
  const exerciseId = params.id;

  if (!user || profile?.role !== 'admin' || !exerciseId) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const url = new URL(request.url);
    const materialId = url.searchParams.get('materialId');

    if (!materialId) {
      return new Response(JSON.stringify({ error: 'materialId obrigatório' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createServerClient();

    // Buscar material para pegar a key do R2
    const { data: material, error } = await adminClient
      .from('exercise_materials')
      .select('file_url, exercise_id')
      .eq('id', materialId)
      .eq('exercise_id', exerciseId)
      .single();

    if (error || !material) {
      return new Response(JSON.stringify({ error: 'Material não encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Extrair key do R2 da URL
    const urlObj = new URL(material.file_url);
    const key = urlObj.pathname.split('/').slice(1).join('/');

    // Deletar do R2
    await deleteObject(key);

    // Deletar do banco
    await adminClient.from('exercise_materials').delete().eq('id', materialId);

    // Log audit
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'material_deleted',
      resource_type: 'exercise_material',
      resource_id: materialId,
      old_data: { name: material.name, exercise_id: exerciseId },
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Delete material error:', error);
    return new Response(JSON.stringify({ error: 'Erro ao deletar material' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};