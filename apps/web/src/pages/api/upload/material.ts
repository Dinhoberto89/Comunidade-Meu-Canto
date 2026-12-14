/* ============================================================
   UPLOAD MATERIAL ENDPOINT
   Gera signed URLs para upload direto do browser para R2
   ============================================================ */

import type { APIRoute } from 'astro';
import { createServerClient } from '@meucanto/lib/supabase/client';
import {
  createPresignedUploadUrl,
  createPresignedPostUrl,
  generateMaterialKey,
  validateMaterialFile,
} from '@meucanto/lib/cloudflare/r2';

export const POST: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Não autorizado' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.json();
    const { exerciseId, fileName, fileType, fileSize, action } = body;

    if (!exerciseId || !fileName || !fileType) {
      return new Response(JSON.stringify({ error: 'exerciseId, fileName e fileType são obrigatórios' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Validar tipo/tamanho antecipadamente
    const mockFile = { type: fileType, size: fileSize || 0 } as File;
    const validation = validateMaterialFile(mockFile);
    if (!validation.valid) {
      return new Response(JSON.stringify({ error: validation.error }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createServerClient();

    // Verificar permissão: admin ou aluno dono da atribuição
    let canUpload = false;

    if (profile?.role === 'admin') {
      canUpload = true;
    } else {
      // Verificar se o aluno tem esse exercício atribuído
      const { data: assignment } = await adminClient
        .from('exercise_assignments')
        .select('id')
        .eq('student_id', user.id)
        .eq('exercise_id', exerciseId)
        .single();

      if (assignment) canUpload = true;
    }

    if (!canUpload) {
      return new Response(JSON.stringify({ error: 'Sem permissão para fazer upload neste exercício' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (action === 'presigned-post') {
      // Presigned POST para upload multipart direto do browser
      const key = generateMaterialKey(exerciseId, fileName);
      const { url, fields, key: uploadKey } = await createPresignedPostUrl(key, fileType);

      return new Response(JSON.stringify({
        uploadUrl: url,
        fields,
        key: uploadKey,
        method: 'POST',
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Presigned PUT (padrão)
    const key = generateMaterialKey(exerciseId, fileName);
    const result = await createPresignedUploadUrl(key, fileType, {
      expiresIn: 3600, // 1 hora
      metadata: {
        uploaded_by: user.id,
        exercise_id: exerciseId,
        original_name: fileName,
      },
    });

    return new Response(JSON.stringify({
      uploadUrl: result.uploadUrl,
      key: result.key,
      headers: result.headers,
      method: 'PUT',
      expiresIn: result.expiresIn,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Upload material error:', error);
    return new Response(JSON.stringify({ error: 'Erro interno do servidor' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  const user = locals.user;
  const profile = locals.profile;

  if (!user || profile?.role !== 'admin') {
    return new Response(JSON.stringify({ error: 'Apenas administradores podem deletar materiais' }), {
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
      .single();

    if (error || !material) {
      return new Response(JSON.stringify({ error: 'Material não encontrado' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Extrair key do R2 da URL
    const urlObj = new URL(material.file_url);
    const key = urlObj.pathname.split('/').slice(1).join('/'); // remove leading /

    // Deletar do R2
    const { deleteObject } = await import('../../../lib/cloudflare/r2');
    await deleteObject(key);

    // Deletar do banco
    await adminClient.from('exercise_materials').delete().eq('id', materialId);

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