/* ============================================================
   CLOUDFLARE R2 INTEGRATION
   S3-compatible client for direct uploads, signed URLs, and management
   ============================================================ */

import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = import.meta.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = import.meta.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = import.meta.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = import.meta.env.R2_BUCKET_NAME || 'meucanto-materials';
const R2_PUBLIC_URL = import.meta.env.R2_PUBLIC_URL;

if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.warn('⚠️ R2 credentials not fully configured. File uploads will not work.');
}

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || 'placeholder',
    secretAccessKey: R2_SECRET_ACCESS_KEY || 'placeholder',
  },
});

export const R2_CONFIG = {
  bucket: R2_BUCKET_NAME,
  publicUrl: R2_PUBLIC_URL,
};

/* ---- KEY GENERATION ---- */

export function generateMaterialKey(exerciseId: string, fileName: string): string {
  const sanitized = fileName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .substring(0, 100);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `exercises/${exerciseId}/${timestamp}_${random}_${sanitized}`;
}

export function generateAvatarKey(userId: string, fileName: string): string {
  const ext = fileName.split('.').pop()?.toLowerCase() || 'png';
  return `avatars/${userId}.${ext}`;
}

export function generateThumbnailKey(videoId: string, fileName: string): string {
  return `thumbnails/${videoId}/${fileName}`;
}

/* ---- SIGNED URLs (for direct browser upload/download) ---- */

export interface PresignedUploadResult {
  uploadUrl: string;
  key: string;
  headers: Record<string, string>;
  expiresIn: number;
}

export async function createPresignedUploadUrl(
  key: string,
  contentType: string,
  options: {
    expiresIn?: number;
    maxSizeBytes?: number;
    metadata?: Record<string, string>;
  } = {}
): Promise<PresignedUploadResult> {
  const { expiresIn = 3600, maxSizeBytes = 50 * 1024 * 1024, metadata = {} } = options;

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
    Metadata: metadata,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn });

  return {
    uploadUrl,
    key,
    headers: {
      'Content-Type': contentType,
    },
    expiresIn,
  };
}

export async function createPresignedDownloadUrl(
  key: string,
  options: { expiresIn?: number; fileName?: string } = {}
): Promise<string> {
  const { expiresIn = 3600, fileName } = options;

  const command = new GetObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
    ResponseContentDisposition: fileName ? `inline; filename="${fileName}"` : undefined,
  });

  return getSignedUrl(s3Client, command, { expiresIn });
}

export async function createPresignedPostUrl(
  key: string,
  contentType: string,
  options: { expiresIn?: number; maxSizeBytes?: number } = {}
): Promise<{ url: string; fields: Record<string, string>; key: string }> {
  // For presigned POST (multipart form upload directly from browser)
  const { expiresIn = 3600, maxSizeBytes = 50 * 1024 * 1024 } = options;

  const policy = {
    expiration: new Date(Date.now() + expiresIn * 1000).toISOString(),
    conditions: [
      { bucket: R2_BUCKET_NAME },
      { key },
      { 'Content-Type': contentType },
      ['content-length-range', 0, maxSizeBytes],
    ],
  };

  const policyBase64 = btoa(JSON.stringify(policy));
  const signature = await crypto.subtle.sign(
    'HMAC',
    await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(R2_SECRET_ACCESS_KEY),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    ),
    new TextEncoder().encode(policyBase64)
  );
  const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)));

  return {
    url: `https://${R2_BUCKET_NAME}.${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/`,
    fields: {
      key,
      policy: policyBase64,
      'x-amz-signature': signatureBase64,
      'x-amz-credential': `${R2_ACCESS_KEY_ID}/${new Date().toISOString().slice(0, 10).replace(/-/g, '')}/auto/s3/aws4_request`,
      'x-amz-algorithm': 'AWS4-HMAC-SHA256',
      'x-amz-date': new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
      'Content-Type': contentType,
    },
    key,
  };
}

/* ---- DIRECT OPERATIONS (server-side) ---- */

export async function uploadObject(
  key: string,
  body: ReadableStream | Blob | ArrayBuffer | string,
  contentType: string,
  metadata: Record<string, string> = {}
): Promise<{ key: string; etag: string }> {
  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
    Body: body as any,
    ContentType: contentType,
    Metadata: metadata,
  });

  const result = await s3Client.send(command);
  return { key, etag: result.ETag || '' };
}

export async function downloadObject(key: string): Promise<{ body: ReadableStream; contentType: string; contentLength: number } | null> {
  try {
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    const result = await s3Client.send(command);
    return {
      body: result.Body as ReadableStream,
      contentType: result.ContentType || 'application/octet-stream',
      contentLength: result.ContentLength || 0,
    };
  } catch (error: any) {
    if (error.name === 'NoSuchKey') return null;
    throw error;
  }
}

export async function deleteObject(key: string): Promise<boolean> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });
    await s3Client.send(command);
    return true;
  } catch {
    return false;
  }
}

export async function getObjectMetadata(key: string): Promise<{ contentType: string; contentLength: number; metadata: Record<string, string>; etag: string } | null> {
  try {
    const command = new HeadObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    const result = await s3Client.send(command);
    return {
      contentType: result.ContentType || 'application/octet-stream',
      contentLength: result.ContentLength || 0,
      metadata: result.Metadata || {},
      etag: result.ETag || '',
    };
  } catch (error: any) {
    if (error.name === 'NoSuchKey') return null;
    throw error;
  }
}

export function getPublicUrl(key: string): string | null {
  if (!R2_PUBLIC_URL) return null;
  return `${R2_PUBLIC_URL.replace(/\/$/, '')}/${key}`;
}

/* ---- VALIDATION HELPERS ---- */

export const ALLOWED_MATERIAL_TYPES = [
  'application/pdf',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'image/png',
  'image/jpeg',
  'image/webp',
];

export const MAX_MATERIAL_SIZE = 50 * 1024 * 1024; // 50MB

export function validateMaterialFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MATERIAL_TYPES.includes(file.type)) {
    return { valid: false, error: `Tipo de arquivo não permitido: ${file.type}. Permitidos: PDF, MP3, WAV, OGG, M4A, PNG, JPG, WebP` };
  }
  if (file.size > MAX_MATERIAL_SIZE) {
    return { valid: false, error: `Arquivo muito grande: ${(file.size / 1024 / 1024).toFixed(1)}MB. Máximo: ${MAX_MATERIAL_SIZE / 1024 / 1024}MB` };
  }
  return { valid: true };
}