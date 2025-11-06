import { NextRequest } from 'next/server';
import { list, put } from '@vercel/blob';
import { extractFirstUrl, fetchJobDescription } from '@/lib/jd';
import { docxToText, extractDefaultFormatting } from '@/lib/resume';
import { tailorResume } from '@/lib/openai';
import { buildDocx } from '@/lib/generateDocx';
import { buildPdf } from '@/lib/generatePdf';

export const runtime = 'nodejs';
export const maxDuration = 30;

function twiml(message: string) {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${message}</Message></Response>`, {
    headers: { 'Content-Type': 'application/xml' },
  });
}

export async function POST(req: NextRequest) {
  const ct = req.headers.get('content-type') || '';
  let bodyText = '';
  if (ct.includes('application/x-www-form-urlencoded')) {
    const text = await req.text();
    const params = new URLSearchParams(text);
    bodyText = params.get('Body') || '';
  } else if (ct.includes('application/json')) {
    const json = await req.json();
    bodyText = json.Body || json.message || '';
  } else {
    const form = await req.formData();
    bodyText = (form.get('Body') as string) || '';
  }

  const url = extractFirstUrl(bodyText || '');
  if (!url) {
    return twiml('Please send a message containing a job URL.');
  }

  // Ensure base resume exists
  const base = await list({ prefix: 'base/base.docx' });
  const baseDoc = base.blobs[0];
  if (!baseDoc) {
    return twiml('No base resume uploaded yet. Visit https://agentic-bc511e71.vercel.app to upload your .docx first.');
  }

  try {
    const [jd, baseArrayBuffer] = await Promise.all([
      fetchJobDescription(url),
      fetch(baseDoc.url).then((r) => r.arrayBuffer()),
    ]);

    const baseBuffer = Buffer.from(baseArrayBuffer);
    const [text, formatting] = await Promise.all([
      docxToText(baseBuffer),
      extractDefaultFormatting(baseBuffer),
    ]);

    const tailored = await tailorResume(text, jd);

    const [docxBuf, pdfBuf] = await Promise.all([
      buildDocx(formatting, tailored),
      buildPdf(tailored),
    ]);

    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const basePath = `generated/${ts}`;

    const [docxUploaded, pdfUploaded, metaUploaded] = await Promise.all([
      put(`${basePath}/resume-tailored.docx`, docxBuf, { access: 'public', contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
      put(`${basePath}/resume-tailored.pdf`, pdfBuf, { access: 'public', contentType: 'application/pdf' }),
      put(`${basePath}/summary.json`, Buffer.from(JSON.stringify(tailored, null, 2)), { access: 'public', contentType: 'application/json' }),
    ]);

    const reply = [
      'Tailored resume ready ?',
      `DOCX: ${docxUploaded.url}`,
      `PDF: ${pdfUploaded.url}`,
      '',
      'Summary of changes:',
      tailored.changeSummary,
    ].join('\n');

    return twiml(reply);
  } catch (e: any) {
    console.error(e);
    return twiml('Failed to process the job link. Please try another URL.');
  }
}
