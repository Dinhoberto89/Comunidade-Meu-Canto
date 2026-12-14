/* ============================================================
   CLOUDFLARE STREAM API ENDPOINTS
   ============================================================ */

import type { APIRoute } from 'astro';
import { createDirectUploadUrl, generateSignedUrl } from '../../../../lib/cloudflare/stream';

export const POST: APIRoute = async ({ params, request, locals }) => {
  const user = locals.user;
  const action = params.action;

  if (!user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    if (action === 'direct-upload') {
      // Admin only - create direct upload URL
      const profile = locals.profile;
      if (profile?.role !== 'admin') {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      const body = await request.json();
      const { fileName, maxDurationSeconds, requireSignedURLs } = body;

      const result = await createDirectUploadUrl({
        meta: fileName ? { name: fileName } : undefined,
        maxDurationSeconds: maxDurationSeconds || 3600,
        requireSignedURLs: requireSignedURLs ?? true,
        allowedOrigins: ['*'],
        thumbnailTimestampPct: 0.1,
      });

      if (!result) {
        return new Response(JSON.stringify({ error: 'Failed to create upload URL' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({
        uploadUrl: result.uploadUrl,
        videoUid: result.videoUid,
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (action === 'signed-url') {
      // Student - generate signed URL for playback
      const body = await request.json();
      const { videoId, expirationSeconds } = body;

      if (!videoId) {
        return new Response(JSON.stringify({ error: 'Video ID required' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Verify user has access to this video (check assignment)
      // For now, generate signed URL
      const url = await generateSignedUrl(videoId, {
        expirationSeconds: expirationSeconds || 3600,
        downloadAllowed: false,
      });

      if (!url) {
        return new Response(JSON.stringify({ error: 'Failed to generate signed URL' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ url }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Stream API error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};