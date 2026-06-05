import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt } = await req.json();

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: `${systemPrompt}\n\nVOICE RULE: Your reply must be 1-2 sentences max. No asterisks, no markdown, no bullet points, no emojis, no stage directions like *smiles*. Plain speech only.` },
        ...messages,
      ],
      max_tokens: 100,
    });

    const response = completion.choices[0]?.message?.content ?? '';
    return NextResponse.json({ response });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
