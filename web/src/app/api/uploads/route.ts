import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { NextResponse } from 'next/server';
import { allowRequest } from '@/lib/rateLimit';
import { getSessionUser } from '@/lib/session';
import { validateAndSanitizeImage } from '@/lib/uploadSecurity';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`upload:${ip}`, 15, 60))) {
    return NextResponse.json({ error: 'Too many uploads' }, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('image');
  if (!(file instanceof File) || file.size === 0 || file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Upload a valid image under 10 MB.' }, { status: 400 });
  }

  try {
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const { buffer } = await validateAndSanitizeImage(rawBuffer);

    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    const filename = `${Date.now()}-${crypto.randomUUID()}.jpg`;
    await writeFile(join(uploadDir, filename), buffer);

    return NextResponse.json({ photoUrl: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Image upload failed' },
      { status: 400 }
    );
  }
}
