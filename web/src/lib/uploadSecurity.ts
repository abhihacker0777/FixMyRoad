import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import { env } from './env';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function validateAndSanitizeImage(rawBuffer: Buffer): Promise<{
  buffer: Buffer;
  mimeType: 'image/webp' | 'image/jpeg';
}> {
  const detected = await fileTypeFromBuffer(rawBuffer);
  if (!detected || !ALLOWED_MIMES.has(detected.mime)) {
    throw new Error('Invalid image file signature. Only JPG, PNG, and WebP are allowed.');
  }

  // Strip all EXIF metadata & re-encode cleanly via sharp (bounded against pixel-bomb DoS)
  const sanitized = await sharp(rawBuffer, { limitInputPixels: 25_000_000 })
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 85 })
    .toBuffer();

  // Attempt automatic face/license-plate privacy blur via ai/ FastAPI service
  try {
    const form = new FormData();
    form.append(
      'file',
      new Blob([new Uint8Array(sanitized)], { type: 'image/jpeg' }),
      'upload.jpg'
    );
    const aiBaseUrl = env.AI_SERVICE_URL.endsWith('/')
      ? env.AI_SERVICE_URL
      : `${env.AI_SERVICE_URL}/`;
    const res = await fetch(new URL('blur-privacy', aiBaseUrl), {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(15_000)
    });
    if (res.ok) {
      const blurred = Buffer.from(await res.arrayBuffer());
      return { buffer: blurred, mimeType: 'image/jpeg' };
    }
  } catch {
    /* fallback to EXIF-stripped sanitized buffer when ai/ service is offline */
  }

  return { buffer: sanitized, mimeType: 'image/jpeg' };
}
