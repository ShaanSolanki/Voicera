import { NextRequest, NextResponse } from 'next/server';

// Only valid bulbul:v2 speakers. Anything else makes Sarvam fall back to its
// default (female) voice — so we map legacy/invalid IDs to a real same-gender
// speaker instead of letting a "male" agent come out female.
const VALID_SPEAKERS = new Set([
  'anushka', 'manisha', 'vidya', 'arya', 'abhilash', 'karun', 'hitesh',
]);
const SPEAKER_ALIASES: Record<string, string> = {
  // legacy female IDs → valid female speakers
  priya: 'manisha', kavya: 'vidya', meera: 'anushka', pavithra: 'manisha', maitreyi: 'vidya',
  // legacy male IDs → valid male speakers
  rahul: 'abhilash', amit: 'karun', aditya: 'hitesh', arvind: 'abhilash', amol: 'karun', amartya: 'hitesh',
};
function resolveSpeaker(voice?: string): string {
  const v = (voice ?? '').toLowerCase();
  if (VALID_SPEAKERS.has(v)) return v;
  return SPEAKER_ALIASES[v] ?? 'anushka';
}

// Sarvam's TTS mangles English contractions (e.g. "I'm" comes out wrong), so for
// English we expand them to full words. The on-screen transcript keeps the
// natural contraction; only the spoken audio uses the clear form.
const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/gi, 'I am'], [/\byou're\b/gi, 'you are'], [/\bwe're\b/gi, 'we are'],
  [/\bthey're\b/gi, 'they are'], [/\bit's\b/gi, 'it is'], [/\bthat's\b/gi, 'that is'],
  [/\bwhat's\b/gi, 'what is'], [/\bhere's\b/gi, 'here is'], [/\bthere's\b/gi, 'there is'],
  [/\bhe's\b/gi, 'he is'], [/\bshe's\b/gi, 'she is'], [/\blet's\b/gi, 'let us'],
  [/\bi've\b/gi, 'I have'], [/\byou've\b/gi, 'you have'], [/\bwe've\b/gi, 'we have'],
  [/\bthey've\b/gi, 'they have'], [/\bi'll\b/gi, 'I will'], [/\byou'll\b/gi, 'you will'],
  [/\bwe'll\b/gi, 'we will'], [/\bthey'll\b/gi, 'they will'], [/\bit'll\b/gi, 'it will'],
  [/\bi'd\b/gi, 'I would'], [/\byou'd\b/gi, 'you would'], [/\bwe'd\b/gi, 'we would'],
  [/\bdon't\b/gi, 'do not'], [/\bdoesn't\b/gi, 'does not'], [/\bdidn't\b/gi, 'did not'],
  [/\bcan't\b/gi, 'cannot'], [/\bwon't\b/gi, 'will not'], [/\bisn't\b/gi, 'is not'],
  [/\baren't\b/gi, 'are not'], [/\bwasn't\b/gi, 'was not'], [/\bweren't\b/gi, 'were not'],
  [/\bhaven't\b/gi, 'have not'], [/\bhasn't\b/gi, 'has not'], [/\bhadn't\b/gi, 'had not'],
  [/\bwouldn't\b/gi, 'would not'], [/\bcouldn't\b/gi, 'could not'], [/\bshouldn't\b/gi, 'should not'],
];
function normalizeForSpeech(text: string, language?: string): string {
  if (!(language ?? '').toLowerCase().startsWith('en')) return text;
  // normalize curly apostrophes so the regexes match
  let out = text.replace(/[‘’]/g, "'");
  for (const [re, full] of CONTRACTIONS) out = out.replace(re, full);
  return out;
}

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
    const speaker = resolveSpeaker(voice);
    const chunks = splitChunks(normalizeForSpeech(text, language));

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
          speaker,
          model: 'bulbul:v2',
          // Higher sample rate = smoother, less robotic audio.
          speech_sample_rate: 24000,
          // Normalises numbers/abbreviations so they're spoken naturally.
          enable_preprocessing: true,
          pitch: 0,
          // Slightly relaxed pace reads as natural human speech, not rushed TTS.
          pace: 0.93,
          // 1.5 clips and sounds hot; ~1.1 keeps a warm, natural level.
          loudness: 1.1,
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
