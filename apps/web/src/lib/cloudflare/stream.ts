/* ============================================================
   CLOUDFLARE STREAM INTEGRATION
   Video hosting with DRM, adaptive streaming, and signed URLs
   ============================================================ */

const STREAM_ACCOUNT_ID = import.meta.env.CLOUDFLARE_STREAM_ACCOUNT_ID;
const STREAM_API_TOKEN = import.meta.env.CLOUDFLARE_STREAM_API_TOKEN;
const STREAM_SIGNING_KEY = import.meta.env.CLOUDFLARE_STREAM_SIGNING_KEY;

const BASE_URL = `https://api.cloudflare.com/client/v4/accounts/${STREAM_ACCOUNT_ID}/stream`;

interface StreamVideo {
  uid: string;
  status: 'ready' | 'pending' | 'error' | 'paused';
  meta: {
    name: string;
    duration: number;
    size: number;
    downloadAllowed: boolean;
  };
  created: string;
  modified: string;
  thumbnail: string;
  preview: string;
  allowedOrigins: string[];
  requireSignedURLs: boolean;
  watermark?: string;
}

interface UploadResult {
  success: boolean;
  video?: StreamVideo;
  error?: string;
}

/* ---- CREATE DIRECT UPLOAD URL (for client-side uploads) ---- */
export async function createDirectUploadUrl(
  options: {
    meta?: { name: string };
    maxDurationSeconds?: number;
    requireSignedURLs?: boolean;
    allowedOrigins?: string[];
    thumbnailTimestampPct?: number;
    watermark?: { uid: string; padding?: string };
  } = {}
): Promise<{ uploadUrl: string; videoUid: string } | null> {
  if (!STREAM_ACCOUNT_ID || !STREAM_API_TOKEN) {
    console.error('Cloudflare Stream not configured');
    return null;
  }

  try {
    const response = await fetch(`${BASE_URL}/direct_upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STREAM_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        maxDurationSeconds: options.maxDurationSeconds || 3600, // 1 hour default
        requireSignedURLs: options.requireSignedURLs ?? true,
        allowedOrigins: options.allowedOrigins || ['*'],
        thumbnailTimestampPct: options.thumbnailTimestampPct ?? 0.1,
        meta: options.meta,
        watermark: options.watermark,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.errors?.[0]?.message || 'Failed to create upload URL');
    }

    return {
      uploadUrl: data.result.uploadURL,
      videoUid: data.result.uid,
    };
  } catch (error) {
    console.error('Create direct upload error:', error);
    return null;
  }
}

/* ---- GET VIDEO DETAILS ---- */
export async function getVideo(uid: string): Promise<StreamVideo | null> {
  if (!STREAM_ACCOUNT_ID || !STREAM_API_TOKEN) return null;

  try {
    const response = await fetch(`${BASE_URL}/${uid}`, {
      headers: { 'Authorization': `Bearer ${STREAM_API_TOKEN}` },
    });

    const data = await response.json();
    return data.success ? data.result : null;
  } catch (error) {
    console.error('Get video error:', error);
    return null;
  }
}

/* ---- LIST VIDEOS ---- */
export async function listVideos(options: {
  search?: string;
  limit?: number;
  cursor?: string;
} = {}): Promise<{ videos: StreamVideo[]; cursor?: string }> {
  if (!STREAM_ACCOUNT_ID || !STREAM_API_TOKEN) return { videos: [] };

  try {
    const params = new URLSearchParams();
    if (options.search) params.append('search', options.search);
    if (options.limit) params.append('limit', String(options.limit));
    if (options.cursor) params.append('cursor', options.cursor);

    const response = await fetch(`${BASE_URL}?${params}`, {
      headers: { 'Authorization': `Bearer ${STREAM_API_TOKEN}` },
    });

    const data = await response.json();
    return {
      videos: data.result || [],
      cursor: data.result_info?.cursor,
    };
  } catch (error) {
    console.error('List videos error:', error);
    return { videos: [] };
  }
}

/* ---- UPDATE VIDEO ---- */
export async function updateVideo(uid: string, updates: {
  meta?: { name?: string };
  requireSignedURLs?: boolean;
  allowedOrigins?: string[];
  thumbnailTimestampPct?: number;
  watermark?: { uid: string; padding?: string } | null;
  scheduledDeletion?: string;
}): Promise<StreamVideo | null> {
  if (!STREAM_ACCOUNT_ID || !STREAM_API_TOKEN) return null;

  try {
    const response = await fetch(`${BASE_URL}/${uid}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STREAM_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    const data = await response.json();
    return data.success ? data.result : null;
  } catch (error) {
    console.error('Update video error:', error);
    return null;
  }
}

/* ---- DELETE VIDEO ---- */
export async function deleteVideo(uid: string): Promise<boolean> {
  if (!STREAM_ACCOUNT_ID || !STREAM_API_TOKEN) return false;

  try {
    const response = await fetch(`${BASE_URL}/${uid}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${STREAM_API_TOKEN}` },
    });

    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Delete video error:', error);
    return false;
  }
}

/* ---- GENERATE SIGNED URL ---- */
export function generateSignedUrl(
  videoUid: string,
  options: {
    expirationSeconds?: number;
    downloadAllowed?: boolean;
    accessRules?: Array<{ type: 'ip' | 'geo'; value: string }>;
  } = {}
): string | null {
  if (!STREAM_SIGNING_KEY || !STREAM_ACCOUNT_ID) {
    console.warn('Stream signing key not configured, returning unsigned URL');
    return `https://videodelivery.net/${videoUid}/manifest/video.m3u8`;
  }

  try {
    // This is a simplified version. In production, use a proper JWT library
    // or Cloudflare's official token generation.
    // For now, return the base URL - implement proper signing with jose or similar
    const expires = Math.floor(Date.now() / 1000) + (options.expirationSeconds || 3600);

    // Note: Proper implementation requires JWT signing with the Ed25519 key
    // This is a placeholder - use @cloudflare/stream-jwt or similar in production
    return `https://videodelivery.net/${videoUid}/manifest/video.m3u8?exp=${expires}`;
  } catch (error) {
    console.error('Generate signed URL error:', error);
    return null;
  }
}

/* ---- GET PLAYER URL ---- */
export function getPlayerUrl(videoUid: string, options: {
  poster?: string;
  controls?: boolean;
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
} = {}): string {
  const params = new URLSearchParams();
  if (options.poster) params.set('poster', options.poster);
  if (options.controls !== undefined) params.set('controls', String(options.controls));
  if (options.autoplay) params.set('autoplay', 'true');
  if (options.muted) params.set('muted', 'true');
  if (options.loop) params.set('loop', 'true');
  if (options.preload) params.set('preload', options.preload);

  return `https://videodelivery.net/${videoUid}/player?${params.toString()}`;
}

/* ---- GET THUMBNAIL URL ---- */
export function getThumbnailUrl(videoUid: string, options: {
  time?: number; // percentage 0-1
  width?: number;
  height?: number;
  fit?: 'crop' | 'scale' | 'contain';
  format?: 'jpg' | 'png' | 'webp';
} = {}): string {
  const params = new URLSearchParams();
  if (options.time !== undefined) params.set('time', String(options.time));
  if (options.width) params.set('width', String(options.width));
  if (options.height) params.set('height', String(options.height));
  if (options.fit) params.set('fit', options.fit);
  if (options.format) params.set('format', options.format);

  return `https://videodelivery.net/${videoUid}/thumbnails/thumbnail.jpg?${params.toString()}`;
}

/* ---- GET EMBED CODE ---- */
export function getEmbedCode(videoUid: string, options: {
  width?: number;
  height?: number;
  allowFullscreen?: boolean;
  style?: string;
} = {}): string {
  const { width = 640, height = 360, allowFullscreen = true, style } = options;
  const playerUrl = getPlayerUrl(videoUid);

  return `<iframe
    src="${playerUrl}"
    width="${width}"
    height="${height}"
    ${allowFullscreen ? 'allowfullscreen' : ''}
    frameborder="0"
    style="${style || 'border: none; border-radius: 8px;'}"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  ></iframe>`;
}

/* ---- WEBHOOK HANDLER ---- */
export interface StreamWebhookEvent {
  eventType: 'video.upload.complete' | 'video.upload.failed' | 'video.created' | 'video.deleted' | 'video.ready';
  video: StreamVideo;
  timestamp: string;
}

export async function handleStreamWebhook(
  event: StreamWebhookEvent,
  handlers: {
    onUploadComplete?: (video: StreamVideo) => Promise<void>;
    onUploadFailed?: (video: StreamVideo, error: string) => Promise<void>;
    onVideoReady?: (video: StreamVideo) => Promise<void>;
  }
) {
  switch (event.eventType) {
    case 'video.upload.complete':
      if (handlers.onUploadComplete) {
        await handlers.onUploadComplete(event.video);
      }
      break;
    case 'video.upload.failed':
      if (handlers.onUploadFailed) {
        await handlers.onUploadFailed(event.video, event.video.meta?.name || 'Unknown error');
      }
      break;
    case 'video.ready':
      if (handlers.onVideoReady) {
        await handlers.onVideoReady(event.video);
      }
      break;
  }
}

/* ---- UPLOAD FROM SERVER (for admin uploads) ---- */
export async function uploadVideoFromUrl(
  videoUrl: string,
  options: {
    meta?: { name: string };
    requireSignedURLs?: boolean;
  } = {}
): Promise<UploadResult> {
  if (!STREAM_ACCOUNT_ID || !STREAM_API_TOKEN) {
    return { success: false, error: 'Cloudflare Stream not configured' };
  }

  try {
    const response = await fetch(`${BASE_URL}/copy`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${STREAM_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: videoUrl,
        meta: options.meta,
        requireSignedURLs: options.requireSignedURLs ?? true,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      return { success: false, error: data.errors?.[0]?.message || 'Upload failed' };
    }

    return { success: true, video: data.result };
  } catch (error) {
    console.error('Upload from URL error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

/* ---- UTILITIES ---- */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}