const MAX_DIMENSION = 2_048;

/** Re-encodes an image through a canvas, which strips EXIF metadata and compresses to WebP. */
export async function prepareImageForUpload(source: File): Promise<File> {
  if (!source.type.startsWith('image/')) return source;
  const bitmap = await createImageBitmap(source);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) return source;
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.84)
  );
  if (!blob) return source;
  return new File([blob], source.name.replace(/\.[^.]+$/, '.webp'), {
    type: 'image/webp',
    lastModified: Date.now()
  });
}

/** Verifies magic bytes for JPEG/PNG/WebP and rejects script/HTML polyglot payloads. */
export function verifyImageMagicBytes(
  bytes: Uint8Array,
  declaredMime: 'image/jpeg' | 'image/png' | 'image/webp'
): boolean {
  if (bytes.length < 12) return false;
  const headText = new TextDecoder().decode(bytes.subarray(0, 256)).toLowerCase();
  if (headText.includes('<script') || headText.includes('<html') || headText.includes('<?php')) {
    return false;
  }
  if (declaredMime === 'image/jpeg') {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (declaredMime === 'image/png') {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  if (declaredMime === 'image/webp') {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}
