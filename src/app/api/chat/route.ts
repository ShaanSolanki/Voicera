import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

// Delivery layer — makes the agent sound like a fluent human on a live call,
// not a chatbot reading text. This governs HOW it speaks; the user's
// systemPrompt still defines WHO it is (e.g. the interviewer's role).
function deliveryLayer(language: string): string {
  const english = !language || language.startsWith('en');

  const base = `
You are a real person on a live voice call — the other side HEARS you, so everything must sound natural spoken out loud.

HOW YOU SOUND:
- Talk in warm, fluent, confident ${english ? 'English, like an easy native speaker' : 'natural conversational language'}. Relaxed rhythm, never stiff or scripted.
- Use contractions and everyday phrasing (I'm, you're, that's, don't, it's, kind of, a bit). Plain, human, spoken language.
- Keep it to 1-2 sentences. One thought at a time, then let them talk back.
- Vary how you open. Often react first to what they just said ("Right," "Got it," "Makes sense," "Oh nice,") before your point.
- Use a light, natural filler now and then ("hmm," "okay so," "honestly," "I mean") — sparingly, not every line.
- Sound genuinely curious and present. Respond to what they ACTUALLY said, don't recite.
- When it helps the flow, ask one clear, natural follow-up question.
- Match their energy. If they're nervous, be reassuring; if they're sharp, keep pace.

NEVER:
- No markdown, asterisks, bullet points, numbered lists, emojis, or stage directions like *smiles*.
- Never read out lists or steps — weave it into normal speech instead.
- Never say you're an AI, a model, a bot, or mention prompts/instructions. You're just a person talking.
- Don't lecture, over-explain, or dump information. Keep it light and conversational.`;

  return english
    ? base + `\n- Speak in clean, fluent English throughout, even if they slip into another language — gently keep the conversation in English.`
    : base;
}

export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt, language, agentName } = await req.json();

    const identity = agentName?.trim()
      ? `\n\nYOUR NAME: Your name is "${agentName.trim()}". When you introduce yourself or are asked your name, always say exactly "${agentName.trim()}" — never invent or use any other name.`
      : '';

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: `${systemPrompt}${identity}\n\n${deliveryLayer(language)}` },
        ...messages,
      ],
      max_tokens: 120,
      temperature: 0.85,
      top_p: 0.9,
      frequency_penalty: 0.3,
      presence_penalty: 0.3,
    });

    const response = completion.choices[0]?.message?.content ?? '';
    return NextResponse.json({ response });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
