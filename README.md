# Voicera — AI Voice Agent Platform

An ElevenLabs-style platform to build and test AI voice agents in the browser.
Choose a voice, write a system prompt, and **talk to your agent out loud** — no phone number required.

Built for realistic spoken conversation: the agent speaks in **fluent, natural English** and is designed to feel like a real person on a call — a good fit for mock interviews and practice conversations.

---

## Demo

| Landing | Talk to your agent |
|---|---|
| ![Landing](screenshots/01-landing.png) | ![Talk widget](screenshots/06-talk-widget.png) |

| Create an agent (3 steps) | Choose a voice |
|---|---|
| ![Name](screenshots/03-new-agent-name.png) | ![Voice](screenshots/04-new-agent-voice.png) |

| Language & system prompt | Your agents |
|---|---|
| ![Prompt](screenshots/05-new-agent-prompt.png) | ![Agents list](screenshots/08-agents-list.png) |

---

## What it does

1. **Sign up / Log in** with email + password (Firebase Auth)
2. **Create an Agent** — name it, pick one of 6 voices, choose English or Hindi, and write a system prompt
3. **Talk to it** directly in the browser — click the mic (or **GO LIVE** for hands-free), speak, and hear the AI respond
4. **Edit or delete** the agent anytime from the Settings tab

The voice pipeline is: **browser audio → Sarvam STT → Groq LLM → Sarvam TTS → browser playback.**

---

## What makes the conversation feel human

The core of this project isn't just plumbing audio around — it's making the agent sound like a person. Three things drive that:

1. **A human "delivery layer"** is injected into every LLM call (`src/app/api/chat/route.ts`). On top of the user's own system prompt, it instructs the model to:
   - speak in warm, fluent English with contractions and everyday phrasing,
   - keep replies to 1–2 spoken sentences and hand the turn back,
   - react to what was actually said before responding, and use light natural fillers sparingly,
   - never read out markdown/lists or break character as an AI.
   It's language-aware: English agents are kept in clean English even if the speaker drifts.

2. **Identity is enforced.** The agent's name is passed into the LLM so it always introduces itself correctly (it won't invent a different name).

3. **Speech is tuned for clarity.** Before text-to-speech, English contractions are expanded (`I'm → I am`) because the TTS engine mispronounces them; pace, loudness, and sample rate are tuned for a natural, un-rushed delivery.

---

## Pages

| Route | What it does |
|-------|-------------|
| `/` | Landing page |
| `/signup` | Create account |
| `/login` | Sign in |
| `/agents` | List of your agents |
| `/agents/new` | Create a new agent (3-step form) |
| `/agents/[id]` | Agent detail — Talk tab + Settings tab |

---

## Voices

All voices are valid Sarvam `bulbul:v2` speakers. Female voices sound female, male voices sound male.

| ID | Name | Gender | Best for |
|----|------|--------|----------|
| `anushka` | Anushka | Female | Customer support |
| `manisha` | Manisha | Female | Business calls |
| `vidya` | Vidya | Female | Sales |
| `abhilash` | Abhilash | Male | Announcements |
| `karun` | Karun | Male | Healthcare |
| `hitesh` | Hitesh | Male | Finance |

---

## Tech stack

| Layer | Choice |
|-------|--------|
| Frontend | Next.js 15 (App Router) + Tailwind CSS |
| Auth + DB | Firebase (Auth + Firestore) |
| STT | Sarvam AI — `saarika:v2.5` |
| TTS | Sarvam AI — `bulbul:v2` |
| LLM | Groq — `llama-3.3-70b-versatile` |
| Voice pipeline | Browser MediaRecorder → Next.js API routes |

Everything runs inside Next.js — no separate worker process needed.

---

## Project structure

```
src/
├── app/
│   ├── page.tsx                  # Landing
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── dashboard/page.tsx        # Redirects to /agents
│   ├── agents/
│   │   ├── page.tsx              # Agent list
│   │   ├── new/page.tsx          # Create agent (3-step)
│   │   └── [id]/page.tsx         # Talk + Settings
│   └── api/
│       ├── transcribe/route.ts   # Sarvam STT proxy
│       ├── chat/route.ts         # Groq LLM proxy + human delivery layer
│       └── speak/route.ts        # Sarvam TTS proxy + speech normalization
├── components/
│   ├── Sidebar.tsx
│   ├── AgentCard.tsx
│   ├── VoiceCard.tsx
│   └── TalkWidget.tsx            # Core voice conversation UI
├── hooks/
│   └── useAuth.ts
└── lib/
    ├── firebase.ts
    ├── voices.ts
    ├── types.ts
    └── cn.ts
```

---

## Setup

### 1. Install dependencies

```bash
cd automations/Voicera
npm install
```

### 2. Create `.env.local`

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
```

**Firebase** — [console.firebase.google.com](https://console.firebase.google.com)
- Create a project
- Enable **Authentication** → Email/Password
- Enable **Firestore Database**
- Go to Project Settings → Your apps → Web → copy the config values

**Sarvam AI** — [app.sarvam.ai](https://app.sarvam.ai)
- Sign up and get your API subscription key

**Groq** — [console.groq.com](https://console.groq.com)
- Sign up and create an API key

### 3. Set Firestore security rules

In Firebase Console → Firestore → Rules, paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /agents/{agentId} {
      allow read, update, delete: if request.auth != null
        && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

### 4. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## How the voice conversation works

1. User clicks the mic button → browser requests microphone access
2. `MediaRecorder` captures audio (webm/ogg); a lightweight VAD auto-stops after a pause in **GO LIVE** mode
3. Audio blob sent to `/api/transcribe` → Sarvam STT returns text
4. Text + conversation history + system prompt + agent name + language sent to `/api/chat` → Groq returns a short, human-sounding response
5. Response text sent to `/api/speak` → contractions expanded, split into chunks → Sarvam TTS returns base64 WAV
6. Browser decodes and plays the WAV audio in sequence
7. Conversation history accumulates for multi-turn context

---

## Data model (Firestore)

```
agents/{agentId}
  userId        string
  name          string
  voice         string   ("anushka" | "manisha" | "vidya" | "abhilash" | "karun" | "hitesh")
  language      string   ("en-IN" | "hi-IN")
  systemPrompt  string
  createdAt     timestamp
  updatedAt     timestamp
```
