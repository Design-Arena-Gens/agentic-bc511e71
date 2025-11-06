import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('resume');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing resume file' }, { status: 400 });
  }
  if (!file.name.endsWith('.docx')) {
    return NextResponse.json({ error: 'Please upload a .docx file' }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = Buffer.from(arrayBuffer);

  const uploaded = await put('base/base.docx', bytes, {
    access: 'public',
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });

  return NextResponse.redirect(new URL('/', req.url), { status: 303 });
}
