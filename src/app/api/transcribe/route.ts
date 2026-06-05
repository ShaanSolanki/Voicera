import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as Blob;
    const language = (formData.get('language') as string) || 'hi-IN';

    if (!file) {
      return NextResponse.json({ error: 'No audio file' }, { status: 400 });
    }

    const sarvamForm = new FormData();
    sarvamForm.append('file', file, 'audio.webm');
    sarvamForm.append('language_code', language);
    sarvamForm.append('model', 'saarika:v2.5');

    const res = await fetch('https://api.sarvam.ai/speech-to-text', {
      method: 'POST',
      headers: { 'api-subscription-key': process.env.SARVAM_API_KEY! },
      body: sarvamForm,
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: err }, { status: 500 });
    }

    const data = await res.json();
    return NextResponse.json({ transcript: data.transcript ?? '' });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
