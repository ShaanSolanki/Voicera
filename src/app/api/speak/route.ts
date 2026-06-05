import { NextRequest, NextResponse } from 'next/server';

function splitChunks(text: string, max = 490): string[] {
  const sentences = text.match(/[^.!?।]+[.!?।]*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if ((current + s).length <= max) {
      current += s;
    } else {
      if (current.trim()) chunks.push(current.trim());
      current = s.length <= max ? s : s.slice(0, max);
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.filter(Boolean);
}

export async function POST(req: NextRequest) {
  try {
    const { text, voice, language } = await req.json();
    const chunks = splitChunks(text);

    const audios: string[] = [];
    for (const chunk of chunks) {
      const res = await fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: {
          'api-subscription-key': process.env.SARVAM_API_KEY!,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: [chunk],
          target_language_code: language ?? 'hi-IN',
          speaker: voice ?? 'anushka',
          model: 'bulbul:v2',
          speech_sample_rate: 22050,
          enable_preprocessing: true,
          pitch: 0,
          pace: 1.0,
          loudness: 1.5,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        return NextResponse.json({ error: err }, { status: 500 });
      }

      const data = await res.json();
      if (data.audios?.[0]) audios.push(data.audios[0]);
    }

    return NextResponse.json({ audios });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
